import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SearchInput } from '@/components/ui/SearchInput';
import { t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import type { Client } from '@gym/shared/types';

interface CreditBalanceWarningModalProps {
  isOpen: boolean;
  clients: Client[];
  onClose: () => void;
  onViewClients: () => void;
}

export const CreditBalanceWarningModal: React.FC<CreditBalanceWarningModalProps> = ({
  isOpen,
  clients,
  onClose,
  onViewClients,
}) => {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const shown = clients.filter(
    (client) =>
      client.fullName.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query)
  );

  return (
    <Modal
      isOpen={isOpen}
      title={t('Clients still have credit')}
      description={t('Credit payments cannot be turned off while these clients have a positive balance.')}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t('Close')}</Button>
          <Button onClick={onViewClients}>{t('View clients with credit')}</Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-bone/65">
        {t('{{total}} clients still have credit.', { total: clients.length })}
      </p>
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder={t('Search clients')}
      />
      <ul className="mt-4 max-h-64 divide-y divide-white/10 overflow-y-auto rounded-xl border border-white/10 px-4">
        {shown.map((client) => (
          <li key={client.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-bone">{client.fullName}</p>
              <p className="truncate text-xs text-bone/55">{client.email}</p>
            </div>
            <span className="shrink-0 text-sm font-semibold tabular-nums text-signal">
              {formatMoney(client.balance)}
            </span>
          </li>
        ))}
        {shown.length === 0 ? (
          <li className="py-5 text-center text-sm text-bone/55">{t('No matches')}</li>
        ) : null}
      </ul>
    </Modal>
  );
};
