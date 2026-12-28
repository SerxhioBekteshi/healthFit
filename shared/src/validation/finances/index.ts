import { z } from 'zod';
import { isoDateSchema } from '../common';

const day = isoDateSchema;
const cents = (value: number): boolean => Number(value.toFixed(2)) === value;
const money = z
  .number()
  .finite()
  .nonnegative()
  .max(9_999_999_999)
  .refine(cents, 'Use at most two decimal places.');
const positiveMoney = money.refine((value) => value > 0, 'Enter an amount greater than zero.');

export const financeFilterSchema = z
  .object({
    period: z
      .enum(['today', 'week', 'month', 'last_month', 'quarter', 'year', 'all', 'custom'])
      .default('month'),
    from: day.optional(),
    to: day.optional(),
  })
  .refine((value) => value.period !== 'custom' || (value.from && value.to), {
    message: 'Choose a start and end date.',
    path: ['from'],
  })
  .refine((value) => !value.from || !value.to || value.from <= value.to, {
    message: 'End date must not precede start date.',
    path: ['to'],
  });

export const financePageSchema = financeFilterSchema.safeExtend({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const invoiceQuerySchema = financePageSchema.safeExtend({
  status: z
    .enum(['unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled'])
    .optional(),
});

export const financeTransactionQuerySchema = financePageSchema.safeExtend({
  kind: z.enum(['income', 'expense']).optional(),
});

export const invoiceLineSchema = z.object({
  description: z.string().trim().min(1).max(200),
  quantity: z.number().int().min(1).max(10_000),
  unitPrice: positiveMoney,
  discount: money.default(0),
  taxRate: z.number().min(0).max(100).refine(cents, 'Use at most two decimal places.').optional(),
});

export const createInvoiceSchema = z.object({
  clientId: z.string().optional(),
  buyerName: z.string().trim().min(1).max(200),
  buyerAddress: z.string().trim().max(300).default(''),
  buyerTaxId: z.string().trim().max(50).default(''),
  dueDate: day,
  lines: z.array(invoiceLineSchema).min(1).max(30),
});

export const recordInvoicePaymentSchema = z.object({
  amount: positiveMoney,
  method: z.enum(['cash', 'bank_transfer']),
  reference: z.string().trim().max(120).default(''),
});

export const financeEntrySchema = z.object({
  kind: z.literal('income'),
  category: z.enum([
    'membership',
    'personal_training',
    'classes',
    'other_services',
    'other',
  ]),
  description: z.string().trim().min(1).max(300),
  amount: positiveMoney,
  occurredAt: day,
  reference: z.string().trim().max(120).default(''),
});

export const financeSettingsSchema = z.object({
  businessName: z.string().trim().min(1).max(200),
  businessAddress: z.string().trim().min(1).max(300),
  registrationNumber: z.string().trim().max(60),
  taxId: z.string().trim().max(60),
  vatRegistered: z.boolean(),
  vatRate: z.number().min(0).max(100).refine(cents, 'Use at most two decimal places.'),
  invoicePrefix: z.string().trim().regex(/^[A-Z0-9-]{1,12}$/, 'Use 1-12 capital letters, numbers or hyphens.'),
});

export type FinanceFilterValues = z.infer<typeof financeFilterSchema>;
export type FinancePageValues = z.infer<typeof financePageSchema>;
export type InvoiceQueryValues = z.infer<typeof invoiceQuerySchema>;
export type CreateInvoiceValues = z.infer<typeof createInvoiceSchema>;
export type RecordInvoicePaymentValues = z.infer<typeof recordInvoicePaymentSchema>;
export type FinanceEntryValues = z.infer<typeof financeEntrySchema>;
export type FinanceSettingsValues = z.infer<typeof financeSettingsSchema>;
