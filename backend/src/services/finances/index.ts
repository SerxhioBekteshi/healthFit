import { Prisma } from '@prisma/client';
import type { TenantContext } from '@/tenant/context';
import { NotFoundError, ValidationError } from '@/errors';
import { localParts, parseDateOnly, startOfLocalDay } from '@/utils/dates';
import type {
  FinanceAuditPage, FinanceFilters, FinanceOverview, FinancePaymentPage,
  FinanceSettings, FinanceTransaction, FinanceTransactionPage,
} from '@gym/shared/types';
import type { FinanceEntryValues, FinancePageValues, FinanceSettingsValues } from '@gym/shared/validation/finances';
import { audit, dateWhere, money, paymentDto, periodRange, validDay } from './utils';
import { invoiceService } from './invoices';

export { invoiceService };
const pageOf = <T extends { id: string }>(items: T[], cursor: string | undefined, limit: number) => {
  const index = cursor ? items.findIndex((item) => item.id === cursor) + 1 : 0;
  if (cursor && index === 0) throw new ValidationError('Invalid cursor.');
  const page = items.slice(index, index + limit);
  return { page, nextCursor: items.length > index + limit ? page[page.length - 1].id : null };
};

const settingsDto = (row: {
  businessName: string; businessAddress: string; registrationNumber: string; taxId: string;
  vatRegistered: boolean; vatRate: Prisma.Decimal; invoicePrefix: string; nextInvoiceNumber: number;
}): FinanceSettings => ({
  businessName: row.businessName, businessAddress: row.businessAddress,
  registrationNumber: row.registrationNumber, taxId: row.taxId, vatRegistered: row.vatRegistered,
  vatRate: row.vatRate.toNumber(), invoicePrefix: row.invoicePrefix,
  nextInvoiceNumber: row.nextInvoiceNumber, fiscalizationStatus: 'not_connected',
});

const entryDto = (row: {
  id: string; source: string; kind: string; category: string; description: string;
  amount: Prisma.Decimal; occurredAt: Date; reference: string;
}): FinanceTransaction => ({
  id: row.id, source: row.source as FinanceTransaction['source'],
  kind: row.kind as FinanceTransaction['kind'], category: row.category,
  description: row.description, amount: row.amount.toNumber(),
  occurredAt: row.occurredAt.toISOString(), reference: row.reference,
  editable: row.source === 'manual',
});

// Old paid sales still appear even if they predate the finance migration.
export const financialRows = async (ctx: TenantContext, filters: FinanceFilters): Promise<FinanceTransaction[]> => {
  const gym = await ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
  const dates = dateWhere(periodRange(filters, gym.timezone));
  const [entries, memberships, sales] = await Promise.all([
    ctx.db.financeEntry.findMany({ where: { occurredAt: dates } }),
    ctx.db.membership.findMany({ where: {
      paymentStatus: 'paid',
      ...(Object.keys(dates).length ? {
        OR: [{ paidAt: dates }, { paidAt: null, createdAt: dates }],
      } : {}),
    } }),
    ctx.db.productSale.findMany({ where: { createdAt: dates }, include: { product: { select: { name: true } } } }),
  ]);
  const recordedRows = await ctx.db.financeEntry.findMany({
    where: { OR: [
      { source: 'membership', sourceId: { in: memberships.map((row) => row.id) } },
      { source: 'product', sourceId: { in: sales.map((row) => row.id) } },
    ] }, select: { source: true, sourceId: true },
  });
  const recorded = new Set(recordedRows.map((entry) => `${entry.source}:${entry.sourceId}`));
  const items = entries.map(entryDto);
  for (const row of memberships) {
    if (recorded.has(`membership:${row.id}`)) continue;
    items.push({
      id: `membership:${row.id}`, source: 'membership', kind: 'income', category: 'membership',
      description: row.planName, amount: row.price.toNumber(), occurredAt: (row.paidAt ?? row.createdAt).toISOString(),
      reference: row.paymentReference, editable: false,
    });
  }
  for (const row of sales) {
    if (recorded.has(`product:${row.id}`)) continue;
    items.push({
      id: `product:${row.id}`, source: 'product', kind: 'income', category: 'other',
      description: row.product.name, amount: row.total.toNumber(), occurredAt: row.createdAt.toISOString(),
      reference: row.id, editable: false,
    });
  }
  return items.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.id.localeCompare(a.id));
};

export const financeService = {
  async settings(ctx: TenantContext): Promise<FinanceSettings> {
    const [row, gym] = await Promise.all([
      ctx.db.financeSettings.findFirst({ where: { gymId: ctx.gymId } }),
      ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { name: true, address: true } }),
    ]);
    return settingsDto(row ?? {
      businessName: gym.name, businessAddress: gym.address, registrationNumber: '', taxId: '',
      vatRegistered: false, vatRate: money(0), invoicePrefix: 'INT', nextInvoiceNumber: 1,
    });
  },
  async saveSettings(ctx: TenantContext, input: FinanceSettingsValues): Promise<FinanceSettings> {
    const result = await ctx.db.$transaction(async (tx) => {
      const row = await tx.financeSettings.upsert({
        where: { gymId: ctx.gymId },
        create: { gymId: ctx.gymId, ...input, vatRate: money(input.vatRate) },
        update: { ...input, vatRate: money(input.vatRate) },
      });
      await audit(tx, ctx.gymId, ctx.user.id, 'updated', 'settings', row.id, JSON.stringify(input));
      return row;
    });
    return settingsDto(result);
  },
  async transactions(ctx: TenantContext, filters: FinancePageValues & { kind?: 'income' | 'expense' }): Promise<FinanceTransactionPage> {
    const items = await financialRows(ctx, filters);
    const { page, nextCursor } = pageOf(items.filter((row) => !filters.kind || row.kind === filters.kind), filters.cursor, filters.limit);
    return { transactions: page, nextCursor };
  },
  async createEntry(ctx: TenantContext, input: FinanceEntryValues): Promise<FinanceTransaction> {
    validDay(input.occurredAt);
    const row = await ctx.db.$transaction(async (tx) => {
      const gym = await tx.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
      const entry = await tx.financeEntry.create({
        data: { gymId: ctx.gymId, source: 'manual', kind: input.kind, category: input.category,
          description: input.description, amount: money(input.amount),
          occurredAt: startOfLocalDay(input.occurredAt, gym.timezone), reference: input.reference },
      });
      await audit(tx, ctx.gymId, ctx.user.id, 'created', 'transaction', entry.id, JSON.stringify(input));
      return entry;
    });
    return entryDto(row);
  },
  async updateEntry(ctx: TenantContext, id: string, input: FinanceEntryValues): Promise<FinanceTransaction> {
    validDay(input.occurredAt);
    return ctx.db.$transaction(async (tx) => {
      const gym = await tx.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
      const existing = await tx.financeEntry.findFirst({ where: { id, source: 'manual', kind: 'income' } });
      if (!existing) throw new NotFoundError('Manual transaction not found.');
      const row = await tx.financeEntry.update({
        where: { id }, data: {
          kind: input.kind, category: input.category, description: input.description,
          amount: money(input.amount), occurredAt: startOfLocalDay(input.occurredAt, gym.timezone), reference: input.reference,
        },
      });
      await audit(tx, ctx.gymId, ctx.user.id, 'updated', 'transaction', id,
        JSON.stringify({ before: entryDto(existing), after: entryDto(row) }));
      return entryDto(row);
    });
  },
  async payments(ctx: TenantContext, filters: FinancePageValues): Promise<FinancePaymentPage> {
    const gym = await ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
    const rows = await ctx.db.financePayment.findMany({
      where: { paidAt: dateWhere(periodRange(filters, gym.timezone)) },
      include: { invoice: { select: { number: true } } },
      orderBy: [{ paidAt: 'desc' }, { id: 'desc' }],
    });
    const { page, nextCursor } = pageOf(rows, filters.cursor, filters.limit);
    return { payments: page.map((row) => paymentDto(row, row.invoice.number)), nextCursor };
  },
  async audit(ctx: TenantContext, filters: FinancePageValues): Promise<FinanceAuditPage> {
    const gym = await ctx.db.gym.findFirstOrThrow({ where: { id: ctx.gymId }, select: { timezone: true } });
    const rows = await ctx.db.financeAudit.findMany({
      where: { createdAt: dateWhere(periodRange(filters, gym.timezone)) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
    const { page, nextCursor } = pageOf(rows, filters.cursor, filters.limit);
    return { events: page.map((row) => ({
      id: row.id, action: row.action, entity: row.entity, entityId: row.entityId,
      actorId: row.actorId, detail: row.detail, createdAt: row.createdAt.toISOString(),
    })), nextCursor };
  },
  async overview(ctx: TenantContext, filters: FinanceFilters): Promise<FinanceOverview> {
    const gym = await ctx.db.gym.findFirstOrThrow({
      where: { id: ctx.gymId }, select: { currency: true, timezone: true },
    });
    const range = periodRange(filters, gym.timezone);
    const [items, invoices, activeMemberships] = await Promise.all([
      financialRows(ctx, filters),
      ctx.db.financeInvoice.findMany({ where: { issueDate: dateWhere(range) } }),
      ctx.db.membership.count({ where: {
        status: 'active', paymentStatus: 'paid',
        startDate: { lte: parseDateOnly(localParts(new Date(), gym.timezone).date) },
        endDate: { gte: parseDateOnly(localParts(new Date(), gym.timezone).date) },
      } }),
    ]);
    const sum = (values: Prisma.Decimal[]) => values.reduce((acc, v) => acc.plus(v), money(0));
    const income = sum(items.filter((item) => item.kind === 'income').map((item) => money(item.amount)));
    const expenses = sum(items.filter((item) => item.kind === 'expense').map((item) => money(item.amount)));
    const valid = invoices.filter((row) => !row.cancelledAt);
    const outstanding = sum(valid.map((row) => row.total.minus(row.paidAmount)));
    const chart = new Map<string, { revenue: Prisma.Decimal; expenses: Prisma.Decimal }>();
    for (const item of items) {
      const label = localParts(new Date(item.occurredAt), gym.timezone).date;
      const point = chart.get(label) ?? { revenue: money(0), expenses: money(0) };
      point[item.kind === 'income' ? 'revenue' : 'expenses'] =
        point[item.kind === 'income' ? 'revenue' : 'expenses'].plus(item.amount);
      chart.set(label, point);
    }
    return {
      currency: gym.currency, from: range.fromLabel, to: range.toLabel,
      revenue: income.toNumber(), expenses: expenses.toNumber(), profit: income.minus(expenses).toNumber(),
      taxes: sum(valid.map((row) => row.tax)).toNumber(),
      paidInvoices: valid.filter((row) => row.paidAmount.greaterThanOrEqualTo(row.total)).length,
      unpaidInvoices: valid.filter((row) => row.paidAmount.lessThan(row.total)).length,
      outstandingAmount: outstanding.toNumber(), activeMemberships,
      chart: [...chart].sort(([a], [b]) => a.localeCompare(b)).map(([label, point]) => ({
        label, revenue: point.revenue.toNumber(), expenses: point.expenses.toNumber(),
      })),
    };
  },
};
