import { randomBytes } from 'node:crypto';
import { Prisma } from '@prisma/client';
import type { Product as ProductRow } from '@prisma/client';
import { chargePayment } from '@/payments';
import { ForbiddenError, NotFoundError, ValidationError } from '@/errors';
import { ledger } from '@/services/ledger';
import { gymLocationService } from '@/services/gym-locations';
import { autoInvoice } from '@/services/finances/invoices';
import { paymentSettingsService } from '@/services/payment-settings';
import { uploadService } from '@/services/uploads';
import type { TenantContext } from '@/tenant/context';
import { retryOnConflict } from '@/utils/transactions';
import type { Product } from '@gym/shared/types';
import {
  isPreparedCategory,
  type ProductFormValues,
  type PurchaseProductValues,
} from '@gym/shared/validation/products';

type ProductWithLocation = ProductRow & { location: { name: string } };
const withLocation = { location: { select: { name: true } } } as const;

const toDto = (row: ProductWithLocation): Product => ({
  id: row.id,
  gymId: row.gymId,
  locationId: row.locationId,
  locationName: row.location.name,
  name: row.name,
  category: row.category,
  imageUrl: row.imageUrl,
  price: row.price.toNumber(),
  stock: row.stock,
  isActive: row.isActive,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

// Fields left out of the request keep their current value on update.
const toData = (
  ctx: TenantContext,
  input: ProductFormValues,
  current?: ProductRow
) => {
  const category = input.category ?? current?.category ?? 'supplement';
  return {
    name: input.name,
    category,
    imageUrl:
      input.imageUrl === undefined
        ? (current?.imageUrl ?? '')
        : uploadService.requireOwnImage(ctx, input.imageUrl),
    price: input.price.toFixed(2),
    // Made-to-order items have no stock to track.
    stock: isPreparedCategory(category) ? 0 : input.stock,
  };
};

const requireProduct = async (
  ctx: TenantContext,
  id: string
): Promise<ProductWithLocation> => {
  const row = await ctx.db.product.findFirst({ where: { id }, include: withLocation });
  if (!row) {
    throw new NotFoundError('Product not found.');
  }
  return row;
};

export const productService = {
  async list(ctx: TenantContext): Promise<Product[]> {
    const rows = await ctx.db.product.findMany({
      // Clients only see what they can actually buy; shakes and smoothies are always made fresh.
      where:
        ctx.role === 'client'
          ? {
              isActive: true,
              location: { isActive: true },
              OR: [
                { stock: { gt: 0 } },
                { category: { in: ['shake', 'smoothie'] } },
              ],
            }
          : {},
      orderBy: { name: 'asc' },
      include: withLocation,
    });
    return rows.map(toDto);
  },

  async create(ctx: TenantContext, input: ProductFormValues): Promise<Product> {
    const location = await gymLocationService.resolveActive(ctx, input.locationId);
    const row = await ctx.db.product.create({
      data: { gymId: ctx.gymId, locationId: location.id, ...toData(ctx, input) },
      include: withLocation,
    });
    return toDto(row);
  },

  async update(
    ctx: TenantContext,
    id: string,
    input: ProductFormValues
  ): Promise<Product> {
    const current = await requireProduct(ctx, id);
    if (input.locationId !== undefined && input.locationId !== current.locationId) {
      await gymLocationService.resolveActive(ctx, input.locationId);
    }
    await ctx.db.product.updateMany({
      where: { id },
      data: {
        ...toData(ctx, input, current),
        ...(input.locationId !== undefined ? { locationId: input.locationId } : {}),
      },
    });
    return toDto(await requireProduct(ctx, id));
  },

  async setActive(
    ctx: TenantContext,
    id: string,
    isActive: boolean
  ): Promise<Product> {
    await requireProduct(ctx, id);
    await ctx.db.product.updateMany({ where: { id }, data: { isActive } });
    return toDto(await requireProduct(ctx, id));
  },

  // Takes one unit of stock and charges for it atomically, so it cannot oversell or overdraw.
  async sell(
    ctx: TenantContext,
    productId: string,
    input: PurchaseProductValues
  ): Promise<Product> {
    const method = input.paymentMethod;
    if (ctx.role === 'client' && method !== 'balance') {
      throw new ForbiddenError('Clients can only pay from their balance.');
    }
    await paymentSettingsService.assertAccepted(ctx, method);
    const clientId =
      ctx.role === 'client' ? ctx.clientId : (input.clientId ?? null);
    if (method === 'balance' && !clientId) {
      throw new ValidationError('Select a client to charge their balance.');
    }
    if (clientId) {
      const client = await ctx.db.client.findFirst({ where: { id: clientId } });
      if (!client) {
        throw new NotFoundError('Client not found.');
      }
      if (!client.isActive) {
        throw new ValidationError('This client account is not active.');
      }
    }

    const product = await ctx.db.product.findFirst({
      where: { id: productId, isActive: true, location: { isActive: true } },
    });
    if (!product) {
      throw new NotFoundError('Product not found or unavailable.');
    }
    if (isPreparedCategory(product.category)) {
      if (ctx.role === 'client') {
        throw new ForbiddenError(
          'Shakes and smoothies are made at the counter and paid in cash.'
        );
      }
      if (method !== 'cash') {
        throw new ValidationError(
          'Shakes and smoothies can only be paid in cash.'
        );
      }
    }

    let providerReference = '';
    if (method !== 'balance') {
      const result = await chargePayment(method, {
        amount: product.price.toNumber(),
        currency: await paymentSettingsService.currencyOf(ctx),
        clientId: clientId ?? '',
        description: `Purchase: ${product.name}`,
        metadata: { gymId: ctx.gymId, productId, kind: 'purchase' },
      });
      if (result.status !== 'succeeded') {
        throw new ValidationError(result.message || 'Payment failed.');
      }
      providerReference = result.providerReference;
    }

    await retryOnConflict(() =>
      ctx.db.$transaction(
        async (tx) => {
          const fresh = await tx.product.findFirst({
            where: { id: productId, isActive: true },
          });
          if (!fresh) {
            throw new NotFoundError('Product not found or unavailable.');
          }
          const taken = isPreparedCategory(fresh.category)
            ? { count: 1 }
            : await tx.product.updateMany({
                where: { id: productId, stock: { gt: 0 } },
                data: { stock: { decrement: 1 } },
              });
          if (taken.count === 0) {
            throw new ValidationError('This product is out of stock.');
          }

          let amount = new Prisma.Decimal(0);
          if (method === 'balance' && clientId) {
            const balance = await ledger.balance(tx, clientId);
            if (balance.lessThan(fresh.price)) {
              throw new ValidationError(
                'Client balance is insufficient for this purchase.'
              );
            }
            amount = fresh.price.negated();
          }

          const sale = await tx.productSale.create({
            data: {
              gymId: ctx.gymId,
              productId,
              clientId,
              quantity: 1,
              unitPrice: fresh.price,
              total: fresh.price,
              paymentMethod: method,
            },
          });

          if (clientId) {
            await tx.balanceTransaction.create({
              data: {
                gymId: ctx.gymId,
                clientId,
                type: 'purchase',
                amount,
                paymentMethod: method,
                providerStatus: 'paid',
                description: `Purchase: ${fresh.name}`,
                referenceId:
                  providerReference ||
                  `BAL-${randomBytes(4).toString('hex').toUpperCase()}`,
              },
            });
          }
          await autoInvoice(tx, ctx.gymId, {
            source: 'product', sourceId: sale.id, clientId,
            buyerName: clientId
              ? (await tx.client.findFirstOrThrow({ where: { id: clientId } })).fullName
              : 'Walk-in customer',
            description: fresh.name, amount: sale.total, method,
            settled: true, actorId: ctx.user.id,
          });
          return sale;
        },
        { isolationLevel: 'Serializable' }
      )
    );

    return toDto(await requireProduct(ctx, productId));
  },
};
