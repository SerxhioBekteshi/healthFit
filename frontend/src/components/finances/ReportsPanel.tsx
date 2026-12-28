import React from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { FinanceSummary } from '@/components/finances/FinanceOverviewPanel';
import { useFinanceReport } from '@/hooks/finances';
import { t } from '@/i18n';
import { downloadReport } from '@/utils/finances';
import type { FinanceFilters } from '@gym/shared/types';

export const ReportsPanel: React.FC<{ filters: FinanceFilters }> = ({ filters }) => {
  const { data, error, isLoading } = useFinanceReport(filters);
  return (
    <div className="space-y-4">
      <Alert tone="info">
        {t('Reports summarize recorded activity. They are not fiscal filings or tax advice.')}
      </Alert>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => void downloadReport(filters, 'pdf')}>
          {t('Export PDF')}
        </Button>
        <Button variant="secondary" onClick={() => void downloadReport(filters, 'xlsx')}>
          {t('Export Excel')}
        </Button>
        <Button variant="secondary" onClick={() => void downloadReport(filters, 'csv')}>
          {t('Export CSV')}
        </Button>
      </div>
      {error ? <Alert>{error.message}</Alert> : null}
      {isLoading ? <Skeleton className="h-96" /> : null}
      {data ? <FinanceSummary data={data} /> : null}
    </div>
  );
};
