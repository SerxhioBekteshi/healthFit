import { t } from '@/i18n';
import { financesService } from '@/services/finances';
import { toast } from '@/utils/toast';
import type { FinanceFilters } from '@gym/shared/types';

export const localDay = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const save = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
};

export const downloadInvoice = async (id: string, number: string): Promise<void> => {
  try {
    save(await financesService.invoicePdf(id), `${number}.pdf`);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : t('Could not download file.'));
  }
};

export const printInvoice = async (id: string): Promise<void> => {
  const tab = window.open('', '_blank');
  if (!tab) {
    toast.error(t('Allow pop-ups to print invoices.'));
    return;
  }
  tab.opener = null;
  try {
    const url = URL.createObjectURL(await financesService.invoicePdf(id));
    tab.location.href = url;
    window.setTimeout(() => URL.revokeObjectURL(url), 120_000);
  } catch (error) {
    tab.close();
    toast.error(error instanceof Error ? error.message : t('Could not download file.'));
  }
};

export const downloadReport = async (
  filters: FinanceFilters,
  format: 'pdf' | 'csv' | 'xlsx'
): Promise<void> => {
  try {
    save(await financesService.reportExport(filters, format), `finance-report.${format}`);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : t('Could not download file.'));
  }
};

export const downloadTransactions = async (
  filters: FinanceFilters,
  format: 'csv' | 'xlsx'
): Promise<void> => {
  try {
    save(await financesService.transactionExport(filters, format), `finance-transactions.${format}`);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : t('Could not download file.'));
  }
};
