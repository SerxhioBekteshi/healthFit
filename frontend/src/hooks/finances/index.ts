import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { financesService } from '@/services/finances';
import type { FinanceFilters, InvoiceStatus } from '@gym/shared/types';
import type {
  CreateInvoiceValues,
  FinanceEntryValues,
  FinanceSettingsValues,
  RecordInvoicePaymentValues,
} from '@gym/shared/validation/finances';

const key = ['finances'] as const;

export const useFinanceOverview = (filters: FinanceFilters) =>
  useQuery({
    queryKey: [...key, 'overview', filters],
    queryFn: () => financesService.overview(filters),
  });

export const useFinanceReport = (filters: FinanceFilters) =>
  useQuery({
    queryKey: [...key, 'reports', filters],
    queryFn: () => financesService.reports(filters),
  });

export const useFinanceInvoices = (filters: FinanceFilters, status?: InvoiceStatus) =>
  useInfiniteQuery({
    queryKey: [...key, 'invoices', filters, status],
    queryFn: ({ pageParam }) => financesService.invoices(filters, status, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });

export const useFinanceTransactions = (filters: FinanceFilters) =>
  useInfiniteQuery({
    queryKey: [...key, 'transactions', filters],
    queryFn: ({ pageParam }) => financesService.transactions(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });

export const useFinancePayments = (filters: FinanceFilters) =>
  useInfiniteQuery({
    queryKey: [...key, 'payments', filters],
    queryFn: ({ pageParam }) => financesService.payments(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });

export const useFinanceAudit = () =>
  useInfiniteQuery({
    queryKey: [...key, 'audit'],
    queryFn: ({ pageParam }) => financesService.audit(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
  });

export const useFinanceSettings = () =>
  useQuery({
    queryKey: [...key, 'settings'],
    queryFn: financesService.settings,
  });

export const useFinanceActions = () => {
  const client = useQueryClient();
  const invalidate = () => client.invalidateQueries({ queryKey: key });

  return {
    saveSettings: useMutation({
      mutationFn: (input: FinanceSettingsValues) => financesService.saveSettings(input),
      meta: { success: 'Tax and legal settings saved.' },
      onSuccess: invalidate,
    }),
    createInvoice: useMutation({
      mutationFn: (input: CreateInvoiceValues) => financesService.createInvoice(input),
      meta: { success: 'Internal invoice created.' },
      onSuccess: invalidate,
    }),
    recordPayment: useMutation({
      mutationFn: ({ id, input }: { id: string; input: RecordInvoicePaymentValues }) =>
        financesService.recordPayment(id, input),
      meta: { success: 'Payment recorded.' },
      onSuccess: invalidate,
    }),
    cancelInvoice: useMutation({
      mutationFn: financesService.cancelInvoice,
      meta: { success: 'Invoice cancelled.' },
      onSuccess: invalidate,
    }),
    createEntry: useMutation({
      mutationFn: (input: FinanceEntryValues) => financesService.createEntry(input),
      meta: { success: 'Transaction added.' },
      onSuccess: invalidate,
    }),
    updateEntry: useMutation({
      mutationFn: ({ id, input }: { id: string; input: FinanceEntryValues }) =>
        financesService.updateEntry(id, input),
      meta: { success: 'Transaction updated.' },
      onSuccess: invalidate,
    }),
  };
};
