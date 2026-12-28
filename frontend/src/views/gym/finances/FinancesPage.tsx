import React, { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { FinancePeriodControl } from '@/components/finances/FinancePeriodControl';
import { FinanceOverviewPanel } from '@/components/finances/FinanceOverviewPanel';
import { InvoicesPanel } from '@/components/finances/InvoicesPanel';
import { PaymentsPanel } from '@/components/finances/PaymentsPanel';
import { ReportsPanel } from '@/components/finances/ReportsPanel';
import { SettingsPanel } from '@/components/finances/SettingsPanel';
import { TransactionsPanel } from '@/components/finances/TransactionsPanel';
import { PageHeader } from '@/components/ui/PageHeader';
import { t } from '@/i18n';
import { localDay } from '@/utils/finances';
import type { FinanceFilters } from '@gym/shared/types';

const sections = [
  'overview', 'invoices', 'transactions', 'payments', 'reports', 'settings',
] as const;
type Section = typeof sections[number];

const title = (section: Section): string => {
  switch (section) {
    case 'overview': return t('Financial Overview');
    case 'invoices': return t('Invoices');
    case 'transactions': return t('Transactions');
    case 'payments': return t('Invoice payments');
    case 'reports': return t('Reports');
    case 'settings': return t('Tax & Legal Settings');
  }
};

export const FinancesPage: React.FC = () => {
  const { section = 'overview' } = useParams<{ section: string }>();
  const [filters, setFilters] = useState<FinanceFilters>({ period: 'month' });
  if (section === 'expenses') {
    return <Navigate to="/finances/transactions" replace />;
  }
  if (!sections.some((item) => item === section)) {
    return <Navigate to="/finances/overview" replace />;
  }
  const current = section as Section;
  const changeFilters = (next: FinanceFilters) => {
    if (next.period === 'custom') {
      const today = localDay(new Date());
      next = { ...next, from: next.from || today, to: next.to || today };
      if (next.from && next.to && next.from > next.to) {
        next = { ...next, to: next.from };
      }
    }
    setFilters(next);
  };
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={t('Finances')}
        title={title(current)}
        description={current === 'payments'
          ? t('Review payments received against invoices; this screen does not charge clients.')
          : t('Manage income and internal invoices for this gym.')}
      />
      <nav aria-label={t('Finance sections')} className="flex gap-2 overflow-x-auto pb-1">
        {sections.map((item) => (
          <Link
            key={item}
            to={`/finances/${item}`}
            aria-current={item === current ? 'page' : undefined}
            className={`shrink-0 rounded-lg border px-3 py-2 text-sm transition ${
              item === current
                ? 'border-signal/40 bg-signal/10 font-medium text-signal'
                : 'border-white/10 text-bone/65 hover:border-white/25 hover:text-bone'
            }`}
          >
            {title(item)}
          </Link>
        ))}
      </nav>
      {current !== 'settings' ? <FinancePeriodControl value={filters} onChange={changeFilters} /> : null}
      {current === 'overview' ? <FinanceOverviewPanel filters={filters} /> : null}
      {current === 'invoices' ? <InvoicesPanel filters={filters} /> : null}
      {current === 'transactions' ? <TransactionsPanel filters={filters} /> : null}
      {current === 'payments' ? <PaymentsPanel filters={filters} /> : null}
      {current === 'reports' ? <ReportsPanel filters={filters} /> : null}
      {current === 'settings' ? <SettingsPanel /> : null}
    </div>
  );
};
