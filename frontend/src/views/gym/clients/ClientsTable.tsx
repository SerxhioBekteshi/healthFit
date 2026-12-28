import React, { useState } from 'react';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { Table, type Column } from '@/components/ui/Table';
import { useTableController } from '@/hooks/table';
import { t } from '@/i18n';
import type { Client } from '@gym/shared/types';

interface ClientsTableProps {
  clients: Client[];
  columns: Column<Client>[];
  activeMembershipIds: Set<string>;
  creditOnly: boolean;
  onCreditFilterChange: (enabled: boolean) => void;
  isLoading: boolean;
  error: string | null;
  action: React.ReactNode;
}

type StatusFilter = 'all' | 'active' | 'inactive';

export const ClientsTable: React.FC<ClientsTableProps> = ({
  clients,
  columns,
  activeMembershipIds,
  creditOnly,
  onCreditFilterChange,
  isLoading,
  error,
  action,
}) => {
  const [status, setStatus] = useState<StatusFilter>('all');
  const table = useTableController({
    rows: clients,
    columns,
    filter: (client) =>
      (!creditOnly || client.balance > 0) &&
      (status === 'all' ||
        activeMembershipIds.has(client.id) === (status === 'active')),
  });

  return (
    <Table
      controller={table}
      rowKey={(client) => client.id}
      isLoading={isLoading}
      error={error}
      searchPlaceholder={t('Search clients')}
      toolbar={
        <>
        <FilterSelect
          label={t('Filter by membership')}
          value={status}
          onChange={(value) => {
            setStatus(value);
            table.setPage(0);
          }}
          options={[
            { value: 'all', label: t('All'), count: clients.length },
            {
              value: 'active',
              label: t('Active'),
              count: clients.filter((client) =>
                activeMembershipIds.has(client.id)
              ).length,
            },
            {
              value: 'inactive',
              label: t('No active membership'),
              count: clients.filter(
                (client) => !activeMembershipIds.has(client.id)
              ).length,
            },
          ]}
        />
        <FilterSelect
          label={t('Credit balance')}
          value={creditOnly ? 'positive' : 'all'}
          onChange={(value) => {
            onCreditFilterChange(value === 'positive');
            table.setPage(0);
          }}
          options={[
            { value: 'all', label: t('All balances') },
            { value: 'positive', label: t('Has credit'), count: clients.filter((client) => client.balance > 0).length },
          ]}
        />
        </>
      }
      action={action}
      emptyTitle={clients.length === 0 ? t('No clients yet') : t('No matches')}
      emptyHint={
        clients.length === 0
          ? t('Create your first client to get started.')
          : t('Try a different search or filter.')
      }
    />
  );
};
