import React, { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { Table, type Column } from '@/components/ui/Table';
import { usePlatformPlans } from '@/hooks/platform-plans';
import { useTableController } from '@/hooks/table';
import { t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import { limitText } from '@/utils/limits';
import type { PlatformPlan } from '@gym/shared/types';
import type { PlatformPlanValues } from '@gym/shared/validation/platform-plans';
import { PlatformPlanFormDrawer } from './PlatformPlanFormDrawer';

export const PlatformPlansPage: React.FC = () => {
  const { plans, isLoading, error, createPlan, updatePlan, setPlanActive } =
    usePlatformPlans();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformPlan | null>(null);

  const saveMutation = editing ? updatePlan : createPlan;

  const openDrawer = (plan: PlatformPlan | null): void => {
    createPlan.reset();
    updatePlan.reset();
    setEditing(plan);
    setIsDrawerOpen(true);
  };

  const onSubmit = async (values: PlatformPlanValues): Promise<void> => {
    try {
      if (editing) {
        await updatePlan.mutateAsync({ id: editing.id, input: values });
      } else {
        await createPlan.mutateAsync(values);
      }
      setIsDrawerOpen(false);
    } catch {
      // The error is shown in the drawer through serverError.
    }
  };

  const columns: Column<PlatformPlan>[] = [
    {
      key: 'name',
      header: t('Plan'),
      primary: true,
      sortValue: (plan) => plan.name,
      cell: (plan) => (
        <div>
          <p className="font-semibold text-bone">{plan.name}</p>
          <p className="text-xs text-bone/45">{plan.currency}</p>
        </div>
      ),
    },
    {
      key: 'monthly',
      header: t('Monthly'),
      sortValue: (plan) => plan.monthlyPrice,
      cell: (plan) => formatMoney(plan.monthlyPrice, plan.currency),
    },
    {
      key: 'yearly',
      header: t('Yearly'),
      sortValue: (plan) => plan.yearlyPrice,
      cell: (plan) => formatMoney(plan.yearlyPrice, plan.currency),
    },
    {
      key: 'setup',
      header: t('Setup fee'),
      sortValue: (plan) => plan.setupFee,
      cell: (plan) => formatMoney(plan.setupFee, plan.currency),
    },
    {
      key: 'domain',
      header: t('Custom domain / month'),
      sortValue: (plan) => plan.customDomainMonthlyPrice,
      cell: (plan) => formatMoney(plan.customDomainMonthlyPrice, plan.currency),
    },
    {
      key: 'limits',
      header: t('Locations'),
      cell: (plan) => (
        <span className="text-xs text-bone/60">
          {limitText(plan.maxLocations)}
        </span>
      ),
    },
    {
      key: 'gyms',
      header: t('Gyms'),
      sortValue: (plan) => plan.subscriptionCount,
      cell: (plan) => plan.subscriptionCount,
    },
    {
      key: 'status',
      header: t('Status'),
      cell: (plan) => (
        <Badge tone={plan.isActive ? 'success' : 'neutral'}>
          {plan.isActive ? t('Active') : t('Paused')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      actions: true,
      align: 'right',
      cell: (plan) => (
        <>
          <Button
            size="sm"
            variant="secondary"
            icon="pencil"
            onClick={() => openDrawer(plan)}
          >
            {t('Edit')}
          </Button>
          <Button
            size="sm"
            variant={plan.isActive ? 'warning' : 'success'}
            disabled={setPlanActive.isPending}
            onClick={() =>
              setPlanActive.mutate({ id: plan.id, isActive: !plan.isActive })
            }
          >
            {plan.isActive ? t('Pause') : t('Activate')}
          </Button>
        </>
      ),
    },
  ];

  const table = useTableController({
    rows: plans,
    columns,
    searchFields: (plan) => [plan.name, plan.currency],
  });

  return (
    <>
      <PageHeader
        title={t('Platform')}
        accent={t('plans')}
        description={t(
          'The tiers you sell to gyms. Price them above your hosting, support and payment costs.'
        )}
        actions={
          <Button icon="plus" onClick={() => openDrawer(null)}>
            {t('Create plan')}
          </Button>
        }
      />

      {setPlanActive.error ? (
        <Alert className="mb-4">{setPlanActive.error.message}</Alert>
      ) : null}

      <Table
        controller={table}
        rowKey={(plan) => plan.id}
        isLoading={isLoading}
        error={error?.message ?? null}
        searchPlaceholder={t('Search by plan name')}
        emptyTitle={t('No plans yet')}
        emptyHint={t('Create the tiers you want to sell to gyms.')}
      />

      <PlatformPlanFormDrawer
        isOpen={isDrawerOpen}
        plan={editing}
        isPending={saveMutation.isPending}
        serverError={saveMutation.error?.message ?? null}
        onSubmit={onSubmit}
        onClose={() => setIsDrawerOpen(false)}
      />
    </>
  );
};
