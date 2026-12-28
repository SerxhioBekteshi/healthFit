import { PDFDocument, StandardFonts } from 'pdf-lib';
import ExcelJS from 'exceljs';
import type { TenantContext } from '@/tenant/context';
import type { FinanceFilters, FinanceTransaction } from '@gym/shared/types';
import { financeService, financialRows, invoiceService } from './index';

type ExportFormat = 'pdf' | 'csv' | 'xlsx';
export interface Download { buffer: Buffer; contentType: string; filename: string }
const documentLabel = 'INTERNAL NON-FISCAL DOCUMENT';
const safeCell = (value: string | number): string =>
  typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
const csvCell = (value: string | number): string => `"${safeCell(value).replace(/"/g, '""')}"`;
const csv = (rows: (string | number)[][]): Buffer =>
  Buffer.from('\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n'), 'utf8');
const xlsx = async (rows: (string | number)[][]): Promise<Buffer> => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Finances');
  rows.forEach((row) => sheet.addRow(row.map((value) => typeof value === 'string' ? safeCell(value) : value)));
  sheet.columns = rows[0].map(() => ({ width: 28 }));
  return Buffer.from(await workbook.xlsx.writeBuffer());
};
const pdf = async (rows: string[]): Promise<Buffer> => {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  let page = document.addPage([595, 842]);
  let y = 810;
  const print = (value: string) => {
    // Standard PDF fonts cannot encode arbitrary Unicode. Replace unsupported glyphs rather than failing exports.
    const printable = [...value].map((char) => {
      try { font.encodeText(char); return char; } catch { return '?'; }
    }).join('');
    for (const part of printable.match(/.{1,95}/g) ?? ['']) {
      if (y < 40) {
        page = document.addPage([595, 842]);
        y = 810;
        page.drawText(documentLabel, { x: 35, y, size: 10, font });
        y -= 18;
      }
      page.drawText(part, { x: 35, y, size: 10, font });
      y -= 18;
    }
  };
  print(documentLabel);
  rows.forEach(print);
  return Buffer.from(await document.save());
};
const transactionRows = (items: FinanceTransaction[]): (string | number)[][] => [
  [documentLabel], ['Date', 'Type', 'Source', 'Category', 'Description', 'Amount', 'Reference'],
  ...items.map((item) => [
    item.occurredAt, item.kind, item.source, item.category, item.description, item.amount, item.reference,
  ]),
];
export const financeExportService = {
  async invoicePdf(ctx: TenantContext, id: string): Promise<Download> {
    const invoice = await invoiceService.get(ctx, id);
    const payments = await ctx.db.financePayment.findMany({ where: { invoiceId: id }, orderBy: { paidAt: 'asc' } });
    const rows = [
      `Invoice ${invoice.number}`, `Issued: ${invoice.issueDate}  Due: ${invoice.dueDate}`,
      `Seller: ${invoice.businessName}`, `Address: ${invoice.businessAddress}`,
      `Registration: ${invoice.businessRegistrationNumber}  Tax ID: ${invoice.businessTaxId}`,
      `Buyer: ${invoice.buyerName}`, `Address: ${invoice.buyerAddress}  Tax ID: ${invoice.buyerTaxId}`,
      ...invoice.lines.map((line) => `${line.description} x${line.quantity} @ ${line.unitPrice} - ${line.discount} tax ${line.taxRate}% = ${line.total}`),
      `Subtotal: ${invoice.subtotal}  Discount: ${invoice.discount}  Tax: ${invoice.tax}`,
      `Total: ${invoice.total} ${invoice.currency}  Paid: ${invoice.paidAmount}  Status: ${invoice.status}`,
      ...payments.map((payment) => `Payment ${payment.paidAt.toISOString()} ${payment.method}: ${payment.amount.toString()} ${payment.reference}`),
    ];
    return { buffer: await pdf(rows), contentType: 'application/pdf', filename: `invoice-${invoice.number}.pdf` };
  },
  async transactions(ctx: TenantContext, filters: FinanceFilters, format: 'csv' | 'xlsx'): Promise<Download> {
    const rows = transactionRows((await financialRows(ctx, filters)).filter((item) => item.kind === 'income'));
    return {
      buffer: format === 'csv' ? csv(rows) : await xlsx(rows),
      contentType: format === 'csv' ? 'text/csv; charset=utf-8' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      filename: `finance-transactions.${format}`,
    };
  },
  async report(ctx: TenantContext, filters: FinanceFilters, format: ExportFormat): Promise<Download> {
    const overview = await financeService.overview(ctx, filters);
    const items = (await financialRows(ctx, filters)).filter((item) => item.kind === 'income');
    const summary: (string | number)[][] = [
      [documentLabel],
      ['Period', overview.from ?? 'all', overview.to ?? 'all'],
      ['Currency', overview.currency],
      ['Revenue', overview.revenue],
      ['Invoice tax (issued)', overview.taxes], ['Outstanding', overview.outstandingAmount],
      ...transactionRows(items),
    ];
    if (format === 'pdf') return {
      buffer: await pdf(summary.map((row) => row.join(' | '))), contentType: 'application/pdf', filename: 'finance-report.pdf',
    };
    return {
      buffer: format === 'csv' ? csv(summary) : await xlsx(summary),
      contentType: format === 'csv' ? 'text/csv; charset=utf-8' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      filename: `finance-report.${format}`,
    };
  },
};
