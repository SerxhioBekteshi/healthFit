import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LoadMore } from '@/components/ui/LoadMore';
import { Table, type Column } from '@/components/ui/Table';
import { EntryDialog, categoryLabel } from '@/components/finances/EntryDialog';
import { useFinanceTransactions } from '@/hooks/finances';
import { useTableController } from '@/hooks/table';
import { t } from '@/i18n';
import { downloadTransactions } from '@/utils/finances';
import { formatDate, formatMoney } from '@/utils/format';
import type { FinanceFilters, FinanceTransaction } from '@gym/shared/types';

interface TransactionsPanelProps {
  filters: FinanceFilters;
}

export const TransactionsPanel: React.FC<TransactionsPanelProps> = ({ filters }) => {
  const [editing, setEditing] = useState<FinanceTransaction | null>(null);
  const [creating, setCreating] = useState(false);
  const transactions = useFinanceTransactions(filters);
  const rows = transactions.data?.pages.flatMap((page) => page.transactions) ?? [];
  const columns: Column<FinanceTransaction>[] = [
    { key: 'description', header: t('Description'), primary: true, cell: (item) => item.description },
    { key: 'date', header: t('Date'), cell: (item) => formatDate(item.occurredAt) },
    { key: 'category', header: t('Category'), cell: (item) => categoryLabel(item.category) },
    { key: 'source', header: t('Source'), cell: (item) =>
      item.source === 'manual' ? t('Manual') : item.source === 'product'
        ? t('Products') : item.source === 'invoice' ? t('Invoice') : t('Membership') },
    { key: 'amount', header: t('Amount'), cell: (item) => formatMoney(item.amount) },
    { key: 'reference', header: t('Reference'), cell: (item) => item.reference || '—' },
    { key: 'actions', header: t('Actions'), actions: true, cell: (item) =>
      item.editable ? (
        <Button size="sm" variant="secondary" onClick={() => setEditing(item)}>{t('Edit')}</Button>
      ) : null },
  ];
  const controller = useTableController({ rows, columns, pageSize: 100_000 });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setCreating(true)}>{t('Add income')}</Button>
        <Button variant="secondary" onClick={() => void downloadTransactions(filters, 'csv')}>{t('Export CSV')}</Button>
        <Button variant="secondary" onClick={() => void downloadTransactions(filters, 'xlsx')}>{t('Export Excel')}</Button>
      </div>
      <div className="max-h-[65vh] overflow-y-auto">
        <Table
          controller={controller}
          rowKey={(item) => item.id}
          isLoading={transactions.isLoading}
          error={transactions.error?.message}
          emptyTitle={t('No transactions in this period.')}
          pagination={false}
          fillHeight={false}
        />
        <LoadMore
          hasMore={Boolean(transactions.hasNextPage)}
          isLoadingMore={transactions.isFetchingNextPage}
          loadMoreFailed={transactions.isFetchNextPageError}
          onLoadMore={() => void transactions.fetchNextPage()}
          itemCount={rows.length}
        />
      </div>
      <EntryDialog isOpen={creating || editing !== null}
        entry={editing} onClose={() => { setCreating(false); setEditing(null); }} />
    </div>
  );
};
