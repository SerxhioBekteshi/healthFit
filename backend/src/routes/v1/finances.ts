import { Router } from 'express';
import { z } from 'zod';
import { ok, parseBody, parseQuery, withTenant } from '@/http/withTenant';
import { requireTenant } from '@/tenant/context';
import { financeService, invoiceService } from '@/services/finances';
import { financeExportService } from '@/services/finances/exports';
import {
  createInvoiceSchema, financeEntrySchema, financeFilterSchema, financePageSchema,
  financeTransactionQuerySchema,
  financeSettingsSchema, invoiceQuerySchema, recordInvoicePaymentSchema,
} from '@gym/shared/validation/finances';

export const financesRouter = Router();
const roles = ['gym_admin'] as const;
const reportExport = financeFilterSchema.safeExtend({ format: z.enum(['pdf', 'csv', 'xlsx']) });
const transactionExport = financeFilterSchema.safeExtend({ format: z.enum(['csv', 'xlsx']) });
const download = (file: { buffer: Buffer; contentType: string; filename: string }, res: import('express').Response) => {
  res.setHeader('Content-Type', file.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.send(file.buffer);
};

financesRouter.get('/overview', withTenant(roles, async (ctx, req) =>
  ok(await financeService.overview(ctx, parseQuery(req, financeFilterSchema)))));
financesRouter.get('/reports', withTenant(roles, async (ctx, req) =>
  ok(await financeService.overview(ctx, parseQuery(req, financeFilterSchema)))));
financesRouter.get('/invoices', withTenant(roles, async (ctx, req) =>
  ok(await invoiceService.list(ctx, parseQuery(req, invoiceQuerySchema)))));
financesRouter.post('/invoices', withTenant(roles, async (ctx, req) =>
  ok(await invoiceService.create(ctx, parseBody(req, createInvoiceSchema)), 201)));
financesRouter.post('/invoices/:id/payments', withTenant(roles, async (ctx, req, params) =>
  ok(await invoiceService.pay(ctx, params.id, parseBody(req, recordInvoicePaymentSchema)), 201)));
financesRouter.post('/invoices/:id/cancel', withTenant(roles, async (ctx, _req, params) =>
  ok(await invoiceService.cancel(ctx, params.id))));
financesRouter.get('/transactions', withTenant(roles, async (ctx, req) =>
  ok(await financeService.transactions(ctx, parseQuery(req, financeTransactionQuerySchema)))));
financesRouter.post('/transactions', withTenant(roles, async (ctx, req) =>
  ok(await financeService.createEntry(ctx, parseBody(req, financeEntrySchema)), 201)));
financesRouter.patch('/transactions/:id', withTenant(roles, async (ctx, req, params) =>
  ok(await financeService.updateEntry(ctx, params.id, parseBody(req, financeEntrySchema)))));
financesRouter.get('/payments', withTenant(roles, async (ctx, req) =>
  ok(await financeService.payments(ctx, parseQuery(req, financePageSchema)))));
financesRouter.get('/audit', withTenant(roles, async (ctx, req) =>
  ok(await financeService.audit(ctx, parseQuery(req, financePageSchema)))));
financesRouter.get('/settings', withTenant(roles, async (ctx) => ok(await financeService.settings(ctx))));
financesRouter.put('/settings', withTenant(roles, async (ctx, req) =>
  ok(await financeService.saveSettings(ctx, parseBody(req, financeSettingsSchema)))));

financesRouter.get('/invoices/:id/pdf', async (req, res) => {
  const ctx = await requireTenant(req, roles);
  download(await financeExportService.invoicePdf(ctx, req.params.id as string), res);
});
financesRouter.get('/reports/export', async (req, res) => {
  const ctx = await requireTenant(req, roles);
  const { format, ...filters } = parseQuery(req, reportExport);
  download(await financeExportService.report(ctx, filters, format), res);
});
financesRouter.get('/transactions/export', async (req, res) => {
  const ctx = await requireTenant(req, roles);
  const { format, ...filters } = parseQuery(req, transactionExport);
  download(await financeExportService.transactions(ctx, filters, format), res);
});
