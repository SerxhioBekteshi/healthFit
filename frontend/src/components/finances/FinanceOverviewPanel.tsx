import React from 'react';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFinanceOverview } from '@/hooks/finances';
import { t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import type { FinanceFilters, FinanceOverview } from '@gym/shared/types';

interface FinanceOverviewPanelProps {
  filters: FinanceFilters;
}

const metric = (label: string, value: string, accent = false) => (
  <Card key={label} className="min-w-0 p-4 sm:p-5">
    <p className="text-xs font-medium uppercase tracking-wide text-bone/50">
      {label}
    </p>
    <p className={`mt-3 break-words text-xl font-semibold sm:text-2xl ${
      accent ? 'text-signal' : 'text-bone'
    }`}>
      {value}
    </p>
  </Card>
);

export const FinanceSummary: React.FC<{ data: FinanceOverview }> = ({
  data,
}) => {
  const money = (value: number) => formatMoney(value, data.currency);
  const max = Math.max(1, ...data.chart.map((point) => point.revenue));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {metric(t('Total revenue'), money(data.revenue), true)}
        {metric(t('Outstanding payments'), money(data.outstandingAmount))}
        {metric(t('Paid invoices'), String(data.paidInvoices))}
        {metric(t('Unpaid invoices'), String(data.unpaidInvoices))}
        {metric(t('Active memberships'), String(data.activeMemberships))}
        {metric(t('Recorded taxes'), money(data.taxes))}
      </div>
      <Card className="p-5">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-bone">{t('Revenue')}</h2>
        </div>
        {data.chart.length ? (
          <div className="flex min-h-52 items-end gap-3 overflow-x-auto pb-1">
            {data.chart.map((point, index) => (
              <div
                key={`${point.label}-${index}`}
                className="flex min-w-12 flex-1 flex-col items-center gap-2"
                title={t('{{label}}: revenue {{revenue}}', {
                  label: point.label,
                  revenue: money(point.revenue),
                })}
              >
                <div className="flex h-40 w-full items-end justify-center border-b border-white/10">
                  <div className="w-6 rounded-t bg-signal" style={{ height: `${point.revenue ? Math.max(2, point.revenue / max * 100) : 0}%` }} />
                </div>
                <span className="max-w-20 truncate text-xs text-bone/50">
                  {point.label}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-bone/50">
            {t('No financial activity in this period.')}
          </p>
        )}
      </Card>
    </div>
  );
};

export const FinanceOverviewPanel: React.FC<FinanceOverviewPanelProps> = ({
  filters,
}) => {
  const { data, isLoading, error } = useFinanceOverview(filters);
  if (error) return <Alert>{error.message}</Alert>;
  if (isLoading) return <Skeleton className="h-96" />;
  return data ? <FinanceSummary data={data} /> : null;
};
