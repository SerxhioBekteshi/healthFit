import { Prisma, type FinanceInvoice as InvoiceRow, type FinanceInvoiceLine as LineRow } from '@prisma/client';
import type { TenantContext } from '@/tenant/context';
import { ConflictError, NotFoundError, ValidationError } from '@/errors';
import { parseDateOnly, formatDateOnly, localParts } from '@/utils/dates';
import { retryOnConflict } from '@/utils/transactions';
import type { FinanceInvoice, FinanceInvoicePage } from '@gym/shared/types';
import type { CreateInvoiceValues, InvoiceQueryValues, RecordInvoicePaymentValues } from '@gym/shared/validation/finances';
import { audit, dateWhere, ensureSettings, money, paymentDto, periodRange, validDay, type FinanceTx } from './utils';

type WithLines = InvoiceRow & { lines: LineRow[] };
const round = (value: Prisma.Decimal): Prisma.Decimal => value.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
export const invoiceDto = (row: WithLines, today = formatDateOnly(new Date())): FinanceInvoice => {
  const status = row.cancelledAt ? 'cancelled' : row.paidAmount.greaterThanOrEqualTo(row.total)
    ? 'paid' : formatDateOnly(row.dueDate) < today ? 'overdue'
    : row.paidAmount.greaterThan(0) ? 'partially_paid' : 'unpaid';
  return {
    id: row.id, number: row.number, source: row.source as FinanceInvoice['source'],
    sourceId: row.sourceId, clientId: row.clientId, buyerName: row.buyerName,
    buyerAddress: row.buyerAddress, buyerTaxId: row.buyerTaxId,
    businessName: row.businessName, businessAddress: row.businessAddress,
    businessTaxId: row.businessTaxId, businessRegistrationNumber: row.businessRegistrationNumber,
    issueDate: row.issueDate.toISOString(), dueDate: formatDateOnly(row.dueDate),
    currency: row.currency, subtotal: row.subtotal.toNumber(), discount: row.discount.toNumber(),
    tax: row.tax.toNumber(), total: row.total.toNumber(), paidAmount: row.paidAmount.toNumber(),
    status, lines: row.lines.map((line) => ({
      description: line.description, quantity: line.quantity, unitPrice: line.unitPrice.toNumber(),
      discount: line.discount.toNumber(), netAmount: line.netAmount.toNumber(),
      taxRate: line.taxRate.toNumber(), taxAmount: line.taxAmount.toNumber(), total: line.total.toNumber(),
    })), createdAt: row.createdAt.toISOString(), fiscalized: false,
  };
};

export interface AutoInvoiceInput {
  source: 'membership' | 'product';
  sourceId: string;
  clientId: string | null;
  buyerName: string;
  description: string;
  amount: Prisma.Decimal;
  method: 'cash' | 'card' | 'balance' | 'bank_transfer' | 'online';
  settled: boolean;
  actorId: string;
}

// Called inside the same transaction as the sale. The settings row is also the atomic counter.
export const createInvoiceWithin = async (tx: FinanceTx, gymId: string, input: {
  source: 'manual' | 'membership' | 'product'; sourceId?: string; clientId?: string | null;
  buyerName: string; buyerAddress?: string; buyerTaxId?: string; dueDate?: Date;
  lines: { description: string; quantity: number; unitPrice: Prisma.Decimal; discount: Prisma.Decimal; taxRate?: Prisma.Decimal; taxAmount?: Prisma.Decimal }[];
  actorId: string; settlement?: { amount: Prisma.Decimal; method: AutoInvoiceInput['method']; reference: string };
}): Promise<WithLines> => {
  const settings = await ensureSettings(tx, gymId, input.actorId);
  const counter = await tx.financeSettings.update({
    where: { gymId }, data: { nextInvoiceNumber: { increment: 1 } },
  });
  const number = `${counter.invoicePrefix}-${String(counter.nextInvoiceNumber - 1).padStart(6, '0')}`;
  const gym = await tx.gym.findFirstOrThrow({ where: { id: gymId }, select: { currency: true, timezone: true, name: true } });
  const lines = input.lines.map((line) => {
    const gross = line.unitPrice.mul(line.quantity);
    if (gross.greaterThan('9999999999.99')) throw new ValidationError('Invoice amount exceeds supported limit.');
    if (line.discount.greaterThan(gross)) throw new ValidationError('Discount cannot exceed the line amount.');
    const netAmount = gross.minus(line.discount);
    const taxRate = line.taxRate ?? (settings.vatRegistered ? settings.vatRate : money(0));
    if (!settings.vatRegistered && taxRate.greaterThan(0)) throw new ValidationError('VAT is not enabled for this gym.');
    const taxAmount = line.taxAmount ?? round(netAmount.mul(taxRate).div(100));
    const { taxAmount: _taxOverride, ...snapshot } = line;
    return { ...snapshot, netAmount, taxRate, taxAmount, total: netAmount.plus(taxAmount) };
  });
  const subtotal = lines.reduce((sum, line) => sum.plus(line.unitPrice.mul(line.quantity)), money(0));
  const discount = lines.reduce((sum, line) => sum.plus(line.discount), money(0));
  const tax = lines.reduce((sum, line) => sum.plus(line.taxAmount), money(0));
  const total = subtotal.minus(discount).plus(tax);
  if ([subtotal, discount, total].some((amount) => amount.greaterThan('9999999999.99'))) {
    throw new ValidationError('Invoice amount exceeds supported limit.');
  }
  const payment = input.settlement;
  if (payment && payment.amount.greaterThan(total)) throw new ValidationError('Payment exceeds invoice total.');
  const row = await tx.financeInvoice.create({
    data: {
      gymId, number, source: input.source, sourceId: input.sourceId,
      clientId: input.clientId, buyerName: input.buyerName, buyerAddress: input.buyerAddress ?? '',
      buyerTaxId: input.buyerTaxId ?? '', businessName: settings.businessName || gym.name,
      businessAddress: settings.businessAddress, businessTaxId: settings.taxId,
      businessRegistrationNumber: settings.registrationNumber,
      dueDate: input.dueDate ?? parseDateOnly(localParts(new Date(), gym.timezone).date),
      currency: gym.currency, subtotal, discount, tax, total, paidAmount: payment?.amount ?? money(0),
      lines: { create: lines.map((line) => ({ gymId, ...line })) },
      ...(payment ? { payments: { create: { gymId, amount: payment.amount, method: payment.method, reference: payment.reference } } } : {}),
    },
    include: { lines: true },
  });
  await audit(tx, gymId, input.actorId, 'created', 'invoice', row.id, number);
  if (payment) await audit(tx, gymId, input.actorId, 'paid', 'invoice', row.id, `${payment.method}: ${payment.amount.toString()}`);
  return row;
};

export const autoInvoice = async (tx: FinanceTx, gymId: string, input: AutoInvoiceInput): Promise<void> => {
  const existing = await tx.financeInvoice.findFirst({ where: { source: input.source, sourceId: input.sourceId } });
  if (existing) return;
  const settings = await ensureSettings(tx, gymId, input.actorId);
  const rate = settings.vatRegistered ? settings.vatRate : money(0);
  const net = round(input.amount.div(rate.div(100).plus(1)));
  const invoice = await createInvoiceWithin(tx, gymId, {
    source: input.source, sourceId: input.sourceId, clientId: input.clientId,
    buyerName: input.buyerName, actorId: input.actorId,
    lines: [{ description: input.description, quantity: 1, unitPrice: net,
      discount: money(0), taxRate: rate, taxAmount: input.amount.minus(net) }],
    ...(input.settled ? { settlement: { amount: input.amount, method: input.method, reference: '' } } : {}),
  });
  if (input.settled) await tx.financeEntry.create({ data: {
    gymId, source: input.source, sourceId: input.sourceId, kind: 'income',
    category: input.source === 'membership' ? 'membership' : 'other',
    description: input.description, amount: invoice.total.minus(invoice.tax),
    occurredAt: new Date(), reference: input.sourceId,
  } });
};

export const invoiceService = {
  async list(ctx: TenantContext, query: InvoiceQueryValues): Promise<FinanceInvoicePage> {
    const gym = await ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
    const rows = await ctx.db.financeInvoice.findMany({
      where: { issueDate: dateWhere(periodRange(query, gym.timezone)) },
      include: { lines: true }, orderBy: [{ issueDate: 'desc' }, { id: 'desc' }],
    });
    const today = localParts(new Date(), gym.timezone).date;
    const filtered = rows.map((row) => invoiceDto(row, today)).filter((row) => !query.status || row.status === query.status);
    const start = query.cursor ? filtered.findIndex((row) => row.id === query.cursor) + 1 : 0;
    if (query.cursor && start === 0) throw new ValidationError('Invalid cursor.');
    const items = filtered.slice(start, start + query.limit);
    return { invoices: items, nextCursor: filtered.length > start + query.limit ? items[items.length - 1].id : null };
  },
  async get(ctx: TenantContext, id: string): Promise<FinanceInvoice> {
    const row = await ctx.db.financeInvoice.findFirst({ where: { id }, include: { lines: true } });
    if (!row) throw new NotFoundError('Invoice not found.');
    const gym = await ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
    return invoiceDto(row, localParts(new Date(), gym.timezone).date);
  },
  async create(ctx: TenantContext, input: CreateInvoiceValues): Promise<FinanceInvoice> {
    if (input.clientId && !await ctx.db.client.findFirst({ where: { id: input.clientId } })) throw new NotFoundError('Client not found.');
    const gym = await ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
    if (validDay(input.dueDate) < parseDateOnly(localParts(new Date(), gym.timezone).date)) throw new ValidationError('Due date must not precede issue date.');
    const row = await retryOnConflict(() => ctx.db.$transaction((tx) => createInvoiceWithin(tx, ctx.gymId, {
      source: 'manual', clientId: input.clientId, buyerName: input.buyerName,
      buyerAddress: input.buyerAddress, buyerTaxId: input.buyerTaxId, dueDate: validDay(input.dueDate),
      lines: input.lines.map((line) => ({
        description: line.description, quantity: line.quantity, unitPrice: money(line.unitPrice),
        discount: money(line.discount), ...(line.taxRate !== undefined ? { taxRate: money(line.taxRate) } : {}),
      })), actorId: ctx.user.id,
    }), { isolationLevel: 'Serializable' }));
    return invoiceDto(row, localParts(new Date(), gym.timezone).date);
  },
  async pay(ctx: TenantContext, id: string, input: RecordInvoicePaymentValues) {
    return retryOnConflict(() => ctx.db.$transaction(async (tx) => {
      const row = await tx.financeInvoice.findFirst({ where: { id } });
      if (!row) throw new NotFoundError('Invoice not found.');
      if (row.cancelledAt) throw new ConflictError('Cancelled invoice cannot be paid.');
      if (row.source !== 'manual') throw new ConflictError('Automatic invoice payments must be settled through their sale.');
      if (money(input.amount).greaterThan(row.total.minus(row.paidAmount))) throw new ValidationError('Payment exceeds outstanding balance.');
      const updated = await tx.financeInvoice.update({
        where: { id, paidAmount: row.paidAmount, cancelledAt: null },
        data: { paidAmount: { increment: input.amount } },
      });
      const payment = await tx.financePayment.create({
        data: { gymId: ctx.gymId, invoiceId: id, amount: money(input.amount), method: input.method, reference: input.reference },
      });
      if (updated.source === 'manual') {
        const netTotal = row.total.minus(row.tax);
        const netAt = (paid: Prisma.Decimal) =>
          paid.mul(netTotal).div(row.total).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
        await tx.financeEntry.create({
        data: { gymId: ctx.gymId, source: 'invoice', sourceId: payment.id, kind: 'income',
          category: 'other', description: `Invoice ${row.number}`,
          amount: netAt(updated.paidAmount).minus(netAt(row.paidAmount)),
          occurredAt: payment.paidAt, reference: input.reference },
        });
      }
      await audit(tx, ctx.gymId, ctx.user.id, 'paid', 'invoice', id, `${input.method}: ${input.amount}`);
      return paymentDto(payment, row.number);
    }, { isolationLevel: 'Serializable' }));
  },
  async cancel(ctx: TenantContext, id: string): Promise<FinanceInvoice> {
    return ctx.db.$transaction(async (tx) => {
      const row = await tx.financeInvoice.findFirst({ where: { id }, include: { lines: true } });
      if (!row) throw new NotFoundError('Invoice not found.');
      if (row.paidAmount.greaterThan(0)) throw new ConflictError('Paid invoices cannot be cancelled.');
      if (row.source !== 'manual') throw new ConflictError('Automatic invoices cannot be cancelled independently of their sale.');
      if (row.cancelledAt) throw new ConflictError('Invoice already cancelled.');
      const updated = await tx.financeInvoice.update({ where: { id, cancelledAt: null }, data: { cancelledAt: new Date() }, include: { lines: true } });
      await audit(tx, ctx.gymId, ctx.user.id, 'cancelled', 'invoice', id, row.number);
      return invoiceDto(updated);
    }, { isolationLevel: 'Serializable' });
  },
};
