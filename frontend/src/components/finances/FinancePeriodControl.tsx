import React from 'react';
import { Select } from '@/components/ui/Select';
import { t } from '@/i18n';
import type { FinanceFilters, FinancePeriod } from '@gym/shared/types';

interface FinancePeriodControlProps {
  value: FinanceFilters;
  onChange: (value: FinanceFilters) => void;
}

const periods: FinancePeriod[] = [
  'today',
  'week',
  'month',
  'last_month',
  'quarter',
  'year',
  'all',
  'custom',
];

const label = (period: FinancePeriod): string => {
  switch (period) {
    case 'today': return t('Today');
    case 'week': return t('This week');
    case 'month': return t('This month');
    case 'last_month': return t('Last month');
    case 'quarter': return t('This quarter');
    case 'year': return t('This year');
    case 'all': return t('All time');
    case 'custom': return t('Custom range');
  }
};

export const FinancePeriodControl: React.FC<FinancePeriodControlProps> = ({
  value,
  onChange,
}) => (
  <div className="inline-flex max-w-full flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-panel p-3">
    <Select
      label={t('Period')}
      value={value.period}
      options={periods.map((period) => ({ value: period, label: label(period) }))}
      onChange={(period) => onChange({ ...value, period })}
    />
    {value.period === 'custom' ? (
      <>
        <label className="grid gap-1 text-xs text-bone/60">
          {t('From')}
          <input
            type="date"
            className="rounded-lg border border-white/15 bg-graphite px-3 py-2 text-sm text-bone"
            value={value.from ?? ''}
            onChange={(event) => onChange({
              ...value,
              from: event.target.value,
              to: value.to && event.target.value > value.to ? event.target.value : value.to,
            })}
          />
        </label>
        <label className="grid gap-1 text-xs text-bone/60">
          {t('To')}
          <input
            type="date"
            className="rounded-lg border border-white/15 bg-graphite px-3 py-2 text-sm text-bone"
            value={value.to ?? ''}
            onChange={(event) => onChange({
              ...value,
              from: value.from && event.target.value < value.from ? event.target.value : value.from,
              to: event.target.value,
            })}
          />
        </label>
      </>
    ) : null}
  </div>
);
