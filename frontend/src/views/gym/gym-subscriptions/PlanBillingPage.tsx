import React from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { t } from '@/i18n';
import { PlanBillingOverview } from './PlanBillingOverview';

export const PlanBillingPage: React.FC = () => (
  <>
    <PageHeader
      title={t('Plan and billing')}
      description={t('What your gym pays the platform for hosting, and the address it is reached at.')}
    />
    <PlanBillingOverview />
  </>
);
