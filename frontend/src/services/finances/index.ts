import { apiClient } from '@/services/api';
import type {
  FinanceAuditPage,
  FinanceFilters,
  FinanceInvoice,
  FinanceInvoicePage,
  FinanceOverview,
  FinancePayment,
  FinancePaymentPage,
  FinanceSettings,
  FinanceTransaction,
  FinanceTransactionPage,
  InvoiceStatus,
} from '@gym/shared/types';
import type {
  CreateInvoiceValues,
  FinanceEntryValues,
  FinanceSettingsValues,
  RecordInvoicePaymentValues,
} from '@gym/shared/validation/finances';

const query = (
  filters: FinanceFilters,
  extra: Record<string, string | undefined> = {}
): string => {
  const params = new URLSearchParams();
  params.set('period', filters.period);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  for (const [key, value] of Object.entries(extra)) {
    if (value) params.set(key, value);
  }
  return params.toString();
};

export const financesService = {
  overview: (filters: FinanceFilters) =>
    apiClient.get<FinanceOverview>(`/finances/overview?${query(filters)}`),
  reports: (filters: FinanceFilters) =>
    apiClient.get<FinanceOverview>(`/finances/reports?${query(filters)}`),
  invoices: (filters: FinanceFilters, status?: InvoiceStatus, cursor?: string) =>
    apiClient.get<FinanceInvoicePage>(
      `/finances/invoices?${query(filters, { status, cursor })}`
    ),
  transactions: (filters: FinanceFilters, cursor?: string) =>
    apiClient.get<FinanceTransactionPage>(
      `/finances/transactions?${query(filters, { cursor, kind: 'income' })}`
    ),
  payments: (filters: FinanceFilters, cursor?: string) =>
    apiClient.get<FinancePaymentPage>(
      `/finances/payments?${query(filters, { cursor })}`
    ),
  audit: (cursor?: string) =>
    apiClient.get<FinanceAuditPage>(
      `/finances/audit?${new URLSearchParams({ period: 'all', ...(cursor ? { cursor } : {}) })}`
    ),
  settings: () => apiClient.get<FinanceSettings>('/finances/settings'),
  saveSettings: (input: FinanceSettingsValues) =>
    apiClient.put<FinanceSettings>('/finances/settings', input),
  createInvoice: (input: CreateInvoiceValues) =>
    apiClient.post<FinanceInvoice>('/finances/invoices', input),
  recordPayment: (id: string, input: RecordInvoicePaymentValues) =>
    apiClient.post<FinancePayment>(`/finances/invoices/${id}/payments`, input),
  cancelInvoice: (id: string) =>
    apiClient.post<FinanceInvoice>(`/finances/invoices/${id}/cancel`),
  createEntry: (input: FinanceEntryValues) =>
    apiClient.post<FinanceTransaction>('/finances/transactions', input),
  updateEntry: (id: string, input: FinanceEntryValues) =>
    apiClient.patch<FinanceTransaction>(`/finances/transactions/${id}`, input),
  invoicePdf: (id: string) =>
    apiClient.download(`/finances/invoices/${id}/pdf`),
  reportExport: (filters: FinanceFilters, format: 'pdf' | 'csv' | 'xlsx') =>
    apiClient.download(
      `/finances/reports/export?${query(filters, { format })}`
    ),
  transactionExport: (
    filters: FinanceFilters,
    format: 'csv' | 'xlsx'
  ) =>
    apiClient.download(
      `/finances/transactions/export?${query(filters, { format })}`
    ),
};
