import React, { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadMore } from '@/components/ui/LoadMore';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table, type Column } from '@/components/ui/Table';
import { useFinanceActions, useFinanceAudit, useFinanceSettings } from '@/hooks/finances';
import { useTableController } from '@/hooks/table';
import { t } from '@/i18n';
import { formatDateTime } from '@/utils/format';
import { toast } from '@/utils/toast';
import { financeSettingsSchema, type FinanceSettingsValues } from '@gym/shared/validation/finances';
import type { FinanceAuditEvent } from '@gym/shared/types';

const blank: FinanceSettingsValues = {
  businessName: '',
  businessAddress: '',
  registrationNumber: '',
  taxId: '',
  vatRegistered: false,
  vatRate: 0,
  invoicePrefix: 'INV',
};
const field = 'w-full rounded-lg border border-white/15 bg-graphite px-3 py-2 text-sm text-bone';
const label = 'grid gap-1 text-sm text-bone/65';

export const SettingsPanel: React.FC = () => {
  const { data, error, isLoading } = useFinanceSettings();
  const audit = useFinanceAudit();
  const [form, setForm] = useState<FinanceSettingsValues>(blank);
  const { saveSettings } = useFinanceActions();
  useEffect(() => {
    if (data) setForm({
      businessName: data.businessName,
      businessAddress: data.businessAddress,
      registrationNumber: data.registrationNumber,
      taxId: data.taxId,
      vatRegistered: data.vatRegistered,
      vatRate: data.vatRate,
      invoicePrefix: data.invoicePrefix,
    });
  }, [data]);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = financeSettingsSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(t('Please check the business details and VAT configuration.'));
      return;
    }
    saveSettings.mutate(parsed.data);
  };
  const rows = audit.data?.pages.flatMap((page) => page.events) ?? [];
  const columns: Column<FinanceAuditEvent>[] = [
    { key: 'action', header: t('Action'), primary: true, cell: (item) => item.action },
    { key: 'entity', header: t('Entity'), cell: (item) => item.entity },
    { key: 'details', header: t('Details'), cell: (item) => item.detail },
    { key: 'date', header: t('Date'), cell: (item) => formatDateTime(item.createdAt) },
  ];
  const controller = useTableController({ rows, columns, pageSize: 100_000 });

  return (
    <div className="space-y-6">
      <Alert tone="warning">
        {t('Fiscalization and e-invoicing are not connected. Internal PDFs are not legally valid fiscal invoices. Consult an Albanian tax professional and use a certified fiscalization provider before issuing fiscal invoices.')}
      </Alert>
      {error ? <Alert>{error.message}</Alert> : null}
      {isLoading ? <Skeleton className="h-96" /> : null}
      {data ? (
        <Card className="p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-bone">{t('Business and tax details')}</h2>
            <p className="mt-1 text-sm text-bone/55">
              {t('Invoice numbers are unique per gym. Verify your legal details and applicable VAT rate with your advisor.')}
            </p>
          </div>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <label className={label}>{t('Registered business name')}
              <input required className={field} value={form.businessName} onChange={(event) =>
                setForm({ ...form, businessName: event.target.value })
              } />
            </label>
            <label className={label}>{t('Business address')}
              <input required className={field} value={form.businessAddress} onChange={(event) =>
                setForm({ ...form, businessAddress: event.target.value })
              } />
            </label>
            <label className={label}>{t('Registration number')}
              <input className={field} value={form.registrationNumber} onChange={(event) =>
                setForm({ ...form, registrationNumber: event.target.value })
              } />
            </label>
            <label className={label}>{t('Tax identification number')}
              <input className={field} value={form.taxId} onChange={(event) =>
                setForm({ ...form, taxId: event.target.value })
              } />
            </label>
            <label className={label}>{t('Invoice prefix')}
              <input required maxLength={12} className={field} value={form.invoicePrefix} onChange={(event) =>
                setForm({ ...form, invoicePrefix: event.target.value.toUpperCase() })
              } />
            </label>
            <label className={label}>{t('VAT rate (%)')}
              <input type="number" min="0" max="100" step="0.01" className={field} value={form.vatRate}
                disabled={!form.vatRegistered}
                onChange={(event) => setForm({ ...form, vatRate: Number(event.target.value) })} />
            </label>
            <label className="flex items-center gap-2 text-sm text-bone">
              <input type="checkbox" checked={form.vatRegistered} onChange={(event) =>
                setForm({ ...form, vatRegistered: event.target.checked })
              } />
              {t('VAT registered')}
            </label>
            <div className="flex items-end justify-end">
              <Button type="submit" loading={saveSettings.isPending}>{t('Save settings')}</Button>
            </div>
          </form>
          <p className="mt-4 text-xs text-bone/50">
            {t('Next internal invoice number')}: {data.nextInvoiceNumber}
          </p>
        </Card>
      ) : null}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-bone">{t('Audit history')}</h2>
        <div className="max-h-[45vh] overflow-y-auto">
          <Table
            controller={controller}
            rowKey={(item) => item.id}
            isLoading={audit.isLoading}
            error={audit.error?.message}
            emptyTitle={t('No financial changes yet.')}
            pagination={false}
            fillHeight={false}
          />
          <LoadMore
            hasMore={Boolean(audit.hasNextPage)}
            isLoadingMore={audit.isFetchingNextPage}
            loadMoreFailed={audit.isFetchNextPageError}
            onLoadMore={() => void audit.fetchNextPage()}
            itemCount={rows.length}
          />
        </div>
      </div>
    </div>
  );
};
