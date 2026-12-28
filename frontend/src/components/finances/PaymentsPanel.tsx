import React from 'react';
import { Alert } from '@/components/ui/Alert';
import { LoadMore } from '@/components/ui/LoadMore';
import { Table, type Column } from '@/components/ui/Table';
import { useFinancePayments } from '@/hooks/finances';
import { useTableController } from '@/hooks/table';
import { t } from '@/i18n';
import { formatDateTime, formatMoney } from '@/utils/format';
import type { FinanceFilters, FinancePayment } from '@gym/shared/types';

export const PaymentsPanel: React.FC<{ filters: FinanceFilters }> = ({ filters }) => {
  const payments = useFinancePayments(filters);
  const rows = payments.data?.pages.flatMap((page) => page.payments) ?? [];
  const columns: Column<FinancePayment>[] = [
    { key: 'invoice', header: t('Invoice'), primary: true, cell: (item) => item.invoiceNumber },
    { key: 'date', header: t('Date'), cell: (item) => formatDateTime(item.paidAt) },
    { key: 'method', header: t('Method'), cell: (item) =>
      item.method === 'bank_transfer' ? t('Bank transfer') : item.method === 'cash'
        ? t('Cash') : item.method === 'balance' ? t('Balance')
          : item.method === 'online' ? t('Online') : t('Card') },
    { key: 'reference', header: t('Reference'), cell: (item) => item.reference || '—' },
    { key: 'amount', header: t('Amount'), cell: (item) => formatMoney(item.amount) },
  ];
  const controller = useTableController({ rows, columns, pageSize: 100_000 });
  return (
    <div className="space-y-4">
      <Alert tone="info">
        {t('Invoice payment history: cash and bank transfers are recorded after receipt; membership and product payments appear automatically. No charge is made here.')}
      </Alert>
      <div className="max-h-[65vh] overflow-y-auto">
        <Table
          controller={controller}
          rowKey={(item) => item.id}
          isLoading={payments.isLoading}
          error={payments.error?.message}
          emptyTitle={t('No payments in this period.')}
          pagination={false}
          fillHeight={false}
        />
        <LoadMore
          hasMore={Boolean(payments.hasNextPage)}
          isLoadingMore={payments.isFetchingNextPage}
          loadMoreFailed={payments.isFetchNextPageError}
          onLoadMore={() => void payments.fetchNextPage()}
          itemCount={rows.length}
        />
      </div>
    </div>
  );
};
