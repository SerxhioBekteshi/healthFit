import type { CurrencyCode } from '../gyms';
import type { PaymentMethod } from '../payments';

export type FinancePeriod =
  | 'today'
  | 'week'
  | 'month'
  | 'last_month'
  | 'quarter'
  | 'year'
  | 'all'
  | 'custom';

export interface FinanceFilters {
  period: FinancePeriod;
  from?: string;
  to?: string;
}

export type InvoiceStatus =
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'cancelled';

export interface FinanceSettings {
  businessName: string;
  businessAddress: string;
  registrationNumber: string;
  taxId: string;
  vatRegistered: boolean;
  vatRate: number;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  fiscalizationStatus: 'not_connected';
}

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  netAmount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
}

export interface FinanceInvoice {
  id: string;
  number: string;
  source: 'manual' | 'membership' | 'product';
  sourceId: string | null;
  clientId: string | null;
  buyerName: string;
  buyerAddress: string;
  buyerTaxId: string;
  businessName: string;
  businessAddress: string;
  businessTaxId: string;
  businessRegistrationNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paidAmount: number;
  status: InvoiceStatus;
  lines: InvoiceLine[];
  createdAt: string;
  fiscalized: false;
}

export interface FinanceInvoicePage {
  invoices: FinanceInvoice[];
  nextCursor: string | null;
}

export interface FinanceTransaction {
  id: string;
  source: 'membership' | 'product' | 'invoice' | 'manual';
  kind: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  occurredAt: string;
  reference: string;
  editable: boolean;
}

export interface FinanceTransactionPage {
  transactions: FinanceTransaction[];
  nextCursor: string | null;
}

export interface FinancePayment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  paidAt: string;
}

export interface FinancePaymentPage {
  payments: FinancePayment[];
  nextCursor: string | null;
}

export interface FinanceChartPoint {
  label: string;
  revenue: number;
  expenses: number;
}

export interface FinanceOverview {
  currency: CurrencyCode;
  from: string | null;
  to: string | null;
  revenue: number;
  expenses: number;
  profit: number;
  taxes: number;
  paidInvoices: number;
  unpaidInvoices: number;
  outstandingAmount: number;
  activeMemberships: number;
  chart: FinanceChartPoint[];
}

export interface FinanceAuditEvent {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  actorId: string;
  detail: string;
  createdAt: string;
}

export interface FinanceAuditPage {
  events: FinanceAuditEvent[];
  nextCursor: string | null;
}
