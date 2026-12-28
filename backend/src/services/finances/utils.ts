import { Prisma, type FinancePayment as PaymentRow } from '@prisma/client';
import type { TenantDb } from '@/tenant/scopedDb';
import { ValidationError } from '@/errors';
import { formatDateOnly, localParts, parseDateOnly, startOfLocalDay, startOfWeekDate } from '@/utils/dates';
import type { FinancePayment, FinanceFilters } from '@gym/shared/types';

export type FinanceTx = Parameters<Parameters<TenantDb['$transaction']>[0]>[0];
export const money = (value: number | string): Prisma.Decimal => new Prisma.Decimal(value);
export const audit = (tx: FinanceTx, gymId: string, actorId: string, action: string, entity: string, entityId: string, detail: string) =>
  tx.financeAudit.create({ data: { gymId, actorId, action, entity, entityId, detail } });

export const ensureSettings = async (tx: FinanceTx, gymId: string, actorId: string) => {
  const existing = await tx.financeSettings.findFirst({ where: { gymId } });
  if (existing) return existing;
  const gym = await tx.gym.findFirstOrThrow({ where: { id: gymId } });
  const created = await tx.financeSettings.upsert({
    where: { gymId }, create: {
      gymId, businessName: gym.name, businessAddress: gym.address,
    }, update: {},
  });
  await audit(tx, gymId, actorId, 'created', 'settings', created.id, 'Default internal non-fiscal settings');
  return created;
};

export const paymentDto = (row: PaymentRow, invoiceNumber: string): FinancePayment => ({
  id: row.id, invoiceId: row.invoiceId, invoiceNumber, amount: row.amount.toNumber(),
  method: row.method, reference: row.reference, paidAt: row.paidAt.toISOString(),
});
export const validDay = (value: string): Date => {
  const date = parseDateOnly(value);
  if (!Number.isFinite(date.getTime()) || formatDateOnly(date) !== value) {
    throw new ValidationError('Invalid calendar date.');
  }
  return date;
};

export interface Range {
  from: Date | null;
  to: Date | null;
  fromLabel: string | null;
  toLabel: string | null;
}
export const periodRange = (filters: FinanceFilters, timeZone: string): Range => {
  const today = localParts(new Date(), timeZone).date;
  const current = parseDateOnly(today);
  const year = current.getUTCFullYear();
  const month = current.getUTCMonth();
  const first = (m: number) => formatDateOnly(new Date(Date.UTC(year, m, 1)));
  let from: string | null = null;
  let to: string | null = today;
  switch (filters.period) {
    case 'today': from = today; break;
    case 'week': from = startOfWeekDate(today); break;
    case 'month': from = first(month); break;
    case 'last_month':
      from = first(month - 1);
      to = formatDateOnly(new Date(Date.UTC(year, month, 0)));
      break;
    case 'quarter': from = first(Math.floor(month / 3) * 3); break;
    case 'year': from = first(0); break;
    case 'all': to = null; break;
    case 'custom': from = filters.from ?? null; to = filters.to ?? null; break;
  }
  if (from && to && from > to) throw new ValidationError('Invalid date range.');
  for (const value of [from, to]) {
    if (value) validDay(value);
  }
  const after = to ? formatDateOnly(new Date(parseDateOnly(to).getTime() + 86400000)) : null;
  return {
    from: from ? startOfLocalDay(from, timeZone) : null,
    to: after ? startOfLocalDay(after, timeZone) : null,
    fromLabel: from, toLabel: to,
  };
};
export const dateWhere = (range: Range): { gte?: Date; lt?: Date } => ({
  ...(range.from ? { gte: range.from } : {}),
  ...(range.to ? { lt: range.to } : {}),
});
