import React, { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadMore } from '@/components/ui/LoadMore';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Table, type Column } from '@/components/ui/Table';
import { InvoiceDialog } from '@/components/finances/InvoiceDialog';
import { useFinanceActions, useFinanceInvoices } from '@/hooks/finances';
import { useTableController } from '@/hooks/table';
import { t } from '@/i18n';
import { downloadInvoice, printInvoice } from '@/utils/finances';
import { formatDate, formatDay, formatMoney } from '@/utils/format';
import { toast } from '@/utils/toast';
import { recordInvoicePaymentSchema } from '@gym/shared/validation/finances';
import type { FinanceFilters, FinanceInvoice, InvoiceStatus } from '@gym/shared/types';

const statuses: InvoiceStatus[] = ['unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled'];
const statusLabel = (status: InvoiceStatus): string => {
  switch (status) {
    case 'unpaid': return t('Unpaid');
    case 'partially_paid': return t('Partially paid');
    case 'paid': return t('Paid');
    case 'overdue': return t('Overdue');
    case 'cancelled': return t('Cancelled');
  }
};

const field = 'w-full rounded-lg border border-white/15 bg-graphite px-3 py-2 text-sm text-bone';

export const InvoicesPanel: React.FC<{ filters: FinanceFilters }> = ({ filters }) => {
  const [status, setStatus] = useState<InvoiceStatus | undefined>();
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<FinanceInvoice | null>(null);
  const [cancelling, setCancelling] = useState<FinanceInvoice | null>(null);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<'cash' | 'bank_transfer'>('cash');
  const [reference, setReference] = useState('');
  const invoices = useFinanceInvoices(filters, status);
  const { cancelInvoice, recordPayment } = useFinanceActions();
  const rows = invoices.data?.pages.flatMap((page) => page.invoices) ?? [];
  const columns: Column<FinanceInvoice>[] = [
    { key: 'number', header: t('Invoice'), primary: true, cell: (item) => item.number },
    { key: 'buyer', header: t('Buyer'), cell: (item) => item.buyerName },
    { key: 'date', header: t('Issued'), cell: (item) => formatDate(item.issueDate) },
    { key: 'due', header: t('Due date'), cell: (item) => formatDay(item.dueDate) },
    { key: 'total', header: t('Total'), cell: (item) => formatMoney(item.total, item.currency) },
    { key: 'paid', header: t('Paid'), cell: (item) => formatMoney(item.paidAmount, item.currency) },
    { key: 'status', header: t('Status'), cell: (item) => statusLabel(item.status) },
    {
      key: 'actions', header: t('Actions'), actions: true,
      cell: (item) => (
        <div className="flex flex-wrap gap-1">
          <Button size="sm" variant="secondary" onClick={() => setSelected(item)}>{t('View')}</Button>
          <Button size="sm" variant="ghost" onClick={() => void downloadInvoice(item.id, item.number)}>
            {t('Download PDF')}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void printInvoice(item.id)}>
            {t('Print')}
          </Button>
          {item.source === 'manual' && !['paid', 'cancelled'].includes(item.status) ? (
            <>
              <Button size="sm" variant="success" onClick={() => {
                setSelected(item);
                setAmount(Number((item.total - item.paidAmount).toFixed(2)));
              }}>{t('Record payment')}</Button>
            </>
          ) : null}
          {item.source === 'manual' && item.paidAmount === 0 && item.status !== 'cancelled' ? (
            <Button size="sm" variant="danger" onClick={() => setCancelling(item)}>{t('Cancel')}</Button>
          ) : null}
        </div>
      ),
    },
  ];
  const controller = useTableController({ rows, columns, pageSize: 100_000 });
  const pay = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    const parsed = recordInvoicePaymentSchema.safeParse({ amount, method, reference });
    if (!parsed.success) {
      toast.error(t('Enter a valid payment amount.'));
      return;
    }
    recordPayment.mutate({ id: selected.id, input: parsed.data }, {
      onSuccess: () => { setSelected(null); setAmount(0); setReference(''); },
    });
  };

  return (
    <div className="space-y-4">
      <Alert tone="info">{t('Invoices are internal, non-fiscal documents. Do not use them as fiscalized receipts.')}</Alert>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Select
          label={t('Invoice status')}
          value={status ?? ''}
          options={[
            { value: '', label: t('All statuses') },
            ...statuses.map((value) => ({ value, label: statusLabel(value) })),
          ]}
          onChange={(value) => setStatus(value || undefined)}
        />
        <Button onClick={() => setCreating(true)}>{t('Create invoice')}</Button>
      </div>
      <div className="max-h-[65vh] overflow-y-auto">
        <Table
          controller={controller}
          rowKey={(item) => item.id}
          isLoading={invoices.isLoading}
          error={invoices.error?.message}
          emptyTitle={t('No invoices in this period.')}
          pagination={false}
          fillHeight={false}
        />
        <LoadMore
          hasMore={Boolean(invoices.hasNextPage)}
          isLoadingMore={invoices.isFetchingNextPage}
          loadMoreFailed={invoices.isFetchNextPageError}
          onLoadMore={() => void invoices.fetchNextPage()}
          itemCount={rows.length}
        />
      </div>
      <InvoiceDialog isOpen={creating} onClose={() => setCreating(false)} />
      <Modal
        isOpen={selected !== null}
        onClose={() => { setSelected(null); setAmount(0); }}
        title={selected ? `${t('Invoice')} ${selected.number}` : t('Invoice')}
        size="lg"
      >
        {selected ? (
          <div className="space-y-4 text-sm">
            <p className="text-bone/65">{selected.businessName} · {selected.businessAddress} · {selected.businessTaxId}</p>
            <p className="text-bone">{selected.buyerName} · {selected.buyerAddress} · {selected.buyerTaxId}</p>
            <div className="space-y-2 border-y border-white/10 py-3">
              {selected.lines.map((line, index) => (
                <div key={index} className="flex justify-between gap-4">
                  <span>{line.description} × {line.quantity} ({t('VAT rate (%)')} {line.taxRate}%)</span>
                  <span>{formatMoney(line.total, selected.currency)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between"><span>{t('Discount')}</span><span>{formatMoney(selected.discount, selected.currency)}</span></div>
            <div className="flex justify-between"><span>{t('Recorded taxes')}</span><span>{formatMoney(selected.tax, selected.currency)}</span></div>
            <div className="flex justify-between font-semibold"><span>{t('Total')}</span><span>{formatMoney(selected.total, selected.currency)}</span></div>
            {amount > 0 && selected.status !== 'cancelled' ? (
              <form onSubmit={pay} className="space-y-3 rounded-xl border border-white/10 p-4">
                <h3 className="font-medium">{t('Record external payment')}</h3>
                <p className="text-bone/55">{t('Only record money already received. This does not charge a card or wallet.')}</p>
                <label className="grid gap-1">{t('Amount')}
                  <input type="number" min="0.01" max={selected.total - selected.paidAmount} step="0.01" required
                    className={field} value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
                </label>
                <Select
                  label={t('Method')}
                  value={method}
                  options={[
                    { value: 'cash', label: t('Cash') },
                    { value: 'bank_transfer', label: t('Bank transfer') },
                  ]}
                  onChange={setMethod}
                />
                <label className="grid gap-1">{t('Reference')}
                  <input className={field} value={reference} onChange={(event) => setReference(event.target.value)} />
                </label>
                <Button type="submit" loading={recordPayment.isPending}>{t('Save payment')}</Button>
              </form>
            ) : null}
          </div>
        ) : null}
      </Modal>
      <ConfirmDialog
        isOpen={cancelling !== null}
        title={t('Cancel invoice?')}
        description={t('Cancellation is recorded in the audit history and cannot be undone.')}
        onClose={() => setCancelling(null)}
        onConfirm={() => cancelling && cancelInvoice.mutate(cancelling.id, {
          onSuccess: () => setCancelling(null),
        })}
        isPending={cancelInvoice.isPending}
      />
    </div>
  );
};
