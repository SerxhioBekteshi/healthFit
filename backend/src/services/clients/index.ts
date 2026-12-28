import { Prisma, type Client as ClientRow } from '@prisma/client';
import { NotFoundError } from '@/errors';
import type { TenantContext } from '@/tenant/context';
import {
  createClientAccount,
  updateClientAccount,
  usersWithLogin,
} from '@/tenant/clientAccounts';
import type { Client } from '@gym/shared/types';
import type {
  CreateClientValues,
  UpdateClientValues,
} from '@gym/shared/validation/clients';

const toDto = (
  row: ClientRow,
  withLogin: Set<string>,
  balances: Map<string, Prisma.Decimal>
): Client => ({
  id: row.id,
  gymId: row.gymId,
  fullName: row.fullName,
  email: row.email,
  phone: row.phone,
  gender: row.gender,
  isActive: row.isActive,
  hasLogin: row.userId !== null && withLogin.has(row.userId),
  balance: (balances.get(row.id) ?? new Prisma.Decimal(0)).toNumber(),
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const toDtos = async (ctx: TenantContext, rows: ClientRow[]): Promise<Client[]> => {
  if (rows.length === 0) return [];
  const withLogin = await usersWithLogin(rows.map((row) => row.userId));
  const totals = await ctx.db.balanceTransaction.groupBy({
    by: ['clientId'],
    where: { clientId: { in: rows.map((row) => row.id) }, providerStatus: 'paid' },
    _sum: { amount: true },
  });
  const balances = new Map(
    totals.map((item) => [item.clientId, item._sum.amount ?? new Prisma.Decimal(0)])
  );
  return rows.map((row) => toDto(row, withLogin, balances));
};

export const clientService = {
  async list(ctx: TenantContext): Promise<Client[]> {
    const rows = await ctx.db.client.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return toDtos(ctx, rows);
  },

  async get(ctx: TenantContext, id: string): Promise<Client> {
    const row = await ctx.db.client.findFirst({ where: { id } });
    if (!row) {
      throw new NotFoundError('Client not found.');
    }
    return (await toDtos(ctx, [row]))[0];
  },

  async create(ctx: TenantContext, input: CreateClientValues): Promise<Client> {
    return (await toDtos(ctx, [await createClientAccount(ctx, input)]))[0];
  },

  async update(
    ctx: TenantContext,
    id: string,
    input: UpdateClientValues
  ): Promise<Client> {
    return (await toDtos(ctx, [await updateClientAccount(ctx, id, input)]))[0];
  },

  async setActive(
    ctx: TenantContext,
    id: string,
    isActive: boolean
  ): Promise<Client> {
    const existing = await ctx.db.client.findFirst({
      where: { id },
      select: { isActive: true },
    });
    if (!existing) {
      throw new NotFoundError('Client not found.');
    }
    await ctx.db.client.updateMany({
      where: { id },
      data: { isActive },
    });
    return clientService.get(ctx, id);
  },
};
