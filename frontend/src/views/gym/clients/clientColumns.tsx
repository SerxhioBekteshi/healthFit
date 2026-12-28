import React from 'react';
import { CheckInCode } from '@/components/clients/CheckInCode';
import { ActionMenu } from '@/components/ui/ActionMenu';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Column } from '@/components/ui/Table';
import { t } from '@/i18n';
import type { Client, Membership } from '@gym/shared/types';
import { genderLabels } from '@/utils/constants/labels';
import { formatDay, formatMoney } from '@/utils/format';
import { membershipPayment, membershipVisits } from './membershipSummary';

interface ClientColumnOptions {
  summaries: Map<string, Membership | undefined>;
  membershipsByClient: Map<string, Membership[]>;
  activeMembershipIds: Set<string>;
  canAssign: boolean;
  invitePending: boolean;
  statusPending: boolean;
  onAssign: (client: Client) => void;
  onReview: (client: Client) => void;
  onBalance: (client: Client) => void;
  onEdit: (client: Client) => void;
  onInvite: (client: Client) => void;
  onDisable: (client: Client) => void;
  onEnable: (client: Client) => void;
}

export const clientColumns = ({
  summaries,
  membershipsByClient,
  activeMembershipIds,
  canAssign,
  invitePending,
  statusPending,
  onAssign,
  onReview,
  onBalance,
  onEdit,
  onInvite,
  onDisable,
  onEnable,
}: ClientColumnOptions): Column<Client>[] => [
  {
    key: 'name',
    header: t('Client'),
    primary: true,
    sortValue: (client) => client.fullName,
    searchValue: (client) => `${client.fullName} ${client.email}`,
    cell: (client) => (
      <div className="flex items-center gap-3">
        <Avatar name={client.fullName} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-bone">{client.fullName}</p>
          <p className="truncate text-xs text-bone/45">{client.email}</p>
        </div>
      </div>
    ),
  },
  {
    key: 'phone',
    header: t('Phone'),
    searchValue: (client) => client.phone,
    cell: (client) => client.phone,
  },
  {
    key: 'code',
    header: t('Check-in code'),
    searchValue: (client) => client.id,
    cell: (client) => <CheckInCode code={client.id} />,
  },
  {
    key: 'gender',
    header: t('Gender'),
    sortValue: (client) => client.gender ?? '',
    searchValue: (client) =>
      client.gender ? genderLabels[client.gender] : t('Not set'),
    cell: (client) =>
      client.gender ? (
        genderLabels[client.gender]
      ) : (
        <span className="text-warn">{t('Not set')}</span>
      ),
  },
  {
    key: 'membership',
    header: t('Membership'),
    sortValue: (client) => (activeMembershipIds.has(client.id) ? 0 : 1),
    searchValue: (client) =>
      activeMembershipIds.has(client.id)
        ? t('Active')
        : t('No active membership'),
    cell: (client) => (
      <Badge tone={activeMembershipIds.has(client.id) ? 'success' : 'neutral'}>
        {activeMembershipIds.has(client.id)
          ? t('Active')
          : t('No active membership')}
      </Badge>
    ),
  },
  {
    key: 'period',
    header: t('Period'),
    sortValue: (client) => summaries.get(client.id)?.endDate ?? '',
    searchValue: (client) => {
      const membership = summaries.get(client.id);
      return membership
        ? `${formatDay(membership.startDate)} ${formatDay(membership.endDate)}`
        : '';
    },
    cell: (client) => {
      const membership = summaries.get(client.id);
      return membership ? (
        <span className="whitespace-nowrap tabular-nums">
          {formatDay(membership.startDate)} → {formatDay(membership.endDate)}
        </span>
      ) : (
        '—'
      );
    },
  },
  {
    key: 'visits',
    header: t('Visits'),
    searchValue: (client) => {
      const membership = summaries.get(client.id);
      return membership ? membershipVisits(membership) : '';
    },
    cell: (client) => {
      const membership = summaries.get(client.id);
      return membership ? membershipVisits(membership) : '—';
    },
  },
  {
    key: 'payment',
    header: t('Payment'),
    searchValue: (client) => {
      const membership = summaries.get(client.id);
      return membership ? membershipPayment(membership) : '';
    },
    cell: (client) => {
      const membership = summaries.get(client.id);
      return membership ? membershipPayment(membership) : '—';
    },
  },
  {
    key: 'balance',
    header: t('Balance'),
    sortValue: (client) => client.balance,
    searchValue: (client) => formatMoney(client.balance),
    cell: (client) => (
      <span className={client.balance > 0 ? 'font-semibold text-signal' : 'text-bone/60'}>
        {formatMoney(client.balance)}
      </span>
    ),
  },
  {
    key: 'status',
    header: t('Account'),
    sortValue: (client) => (client.isActive ? 0 : 1),
    searchValue: (client) => (client.isActive ? t('Enabled') : t('Disabled')),
    cell: (client) => (
      <Badge
        tone={
          !client.hasLogin ? 'warning' : client.isActive ? 'success' : 'neutral'
        }
      >
        {!client.hasLogin
          ? t('Invite pending')
          : client.isActive
            ? t('Enabled')
            : t('Disabled')}
      </Badge>
    ),
  },
  {
    key: 'actions',
    header: t('Actions'),
    actions: true,
    align: 'right',
    cell: (client) => (
      <div className="flex items-center justify-end gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={
            !membershipsByClient.has(client.id) &&
            (!client.isActive || !canAssign)
          }
          onClick={() =>
            membershipsByClient.has(client.id)
              ? onReview(client)
              : onAssign(client)
          }
        >
          {membershipsByClient.has(client.id)
            ? t('Review membership')
            : t('Assign membership')}
        </Button>
        <ActionMenu
          items={[
            {
              label: t('View details'),
              icon: 'eye',
              onClick: () => onReview(client),
            },
            {
              label: t('Balance'),
              icon: 'wallet',
              onClick: () => onBalance(client),
            },
            {
              label: t('Edit'),
              icon: 'pencil',
              onClick: () => onEdit(client),
            },
            {
              label: client.hasLogin
                ? t('Reset password link')
                : t('Invite link'),
              icon: 'key',
              hint: client.hasLogin
                ? t('A one-time link so this client can set a new password.')
                : t(
                    'A one-time link so this client can set a password and sign in.'
                  ),
              disabled: invitePending,
              onClick: () => onInvite(client),
            },
            {
              label: client.isActive
                ? t('Disable account')
                : t('Enable account'),
              icon: 'power',
              tone: client.isActive ? 'warning' : 'success',
              hint: client.isActive
                ? t('Block sign-in and check-in. Memberships are not changed.')
                : t('Let this client sign in and check in again.'),
              disabled: statusPending,
              onClick: () =>
                client.isActive ? onDisable(client) : onEnable(client),
            },
          ]}
        />
      </div>
    ),
  },
];
