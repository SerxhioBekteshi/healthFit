import React from 'react';
import { Drawer } from '@/components/ui/Drawer';
import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { t } from '@/i18n';
import type { Client, Membership } from '@gym/shared/types';
import {
  genderLabels,
  membershipStatusLabels,
  membershipStatusTone,
} from '@/utils/constants/labels';
import { formatDateTime, formatDay, formatMoney } from '@/utils/format';
import { membershipPayment, membershipVisits } from './membershipSummary';

interface ClientDetailsDrawerProps {
  client: Client | null;
  memberships: Membership[];
  canAssign: boolean;
  actionError: string | null;
  isConfirming: boolean;
  isCancelling: boolean;
  onAssign: (client: Client) => void;
  onRenew: (membership: Membership) => void;
  onConfirmPayment: (membership: Membership) => void;
  onCancelMembership: (membership: Membership) => void;
  onClose: () => void;
}

const Detail: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="border-b border-white/[0.07] pb-4 last:border-b-0">
    <dt className="text-xs font-medium text-bone/45">{label}</dt>
    <dd className="mt-1.5 text-sm text-bone">{value}</dd>
  </div>
);

export const ClientDetailsDrawer: React.FC<ClientDetailsDrawerProps> = ({
  client,
  memberships,
  canAssign,
  actionError,
  isConfirming,
  isCancelling,
  onAssign,
  onRenew,
  onConfirmPayment,
  onCancelMembership,
  onClose,
}) => (
  <Drawer
    isOpen={client !== null}
    title={t('Client details')}
    description={t('Review the client profile and memberships.')}
    onClose={onClose}
    showSubmit={false}
    cancelLabel={t('Close')}
    size="lg"
  >
    {client ? (
      <div className="space-y-8">
        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <Avatar name={client.fullName} size="lg" />
          <div>
            <p className="text-lg font-semibold text-bone">{client.fullName}</p>
            <p className="text-sm text-bone/55">{client.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={client.isActive ? 'success' : 'neutral'}>
                {client.isActive ? t('Enabled') : t('Disabled')}
              </Badge>
              <Badge
                tone={
                  memberships.some(
                    (item) =>
                      item.status === 'active' && item.paymentStatus === 'paid'
                  )
                    ? 'success'
                    : 'neutral'
                }
              >
                {memberships.some(
                  (item) =>
                    item.status === 'active' && item.paymentStatus === 'paid'
                )
                  ? t('Active membership')
                  : t('No active membership')}
              </Badge>
            </div>
          </div>
        </div>
        <section>
          <h3 className="mb-4 font-semibold text-bone">{t('Profile')}</h3>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label={t('Phone')} value={client.phone} />
            <Detail
              label={t('Gender')}
              value={client.gender ? genderLabels[client.gender] : t('Not set')}
            />
            <Detail label={t('Check-in code')} value={client.id} />
            <Detail
              label={t('Created')}
              value={formatDateTime(client.createdAt)}
            />
          </dl>
        </section>
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-bone">{t('Memberships')}</h3>
            <Button
              size="sm"
              icon="plus"
              disabled={!canAssign}
              onClick={() => onAssign(client)}
            >
              {t('Assign membership')}
            </Button>
          </div>
          {actionError ? <Alert className="mb-4">{actionError}</Alert> : null}
          {memberships.length === 0 ? (
            <p className="rounded-xl border border-white/10 p-5 text-sm text-bone/55">
              {t('No memberships recorded yet.')}
            </p>
          ) : (
            <div className="space-y-3">
              {memberships.map((membership) => (
                <div
                  key={membership.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-bone">
                        {membership.planName}
                      </p>
                      <p className="mt-1 text-sm text-bone/55">
                        {formatDay(membership.startDate)} →{' '}
                        {formatDay(membership.endDate)}
                      </p>
                    </div>
                    <Badge tone={membershipStatusTone[membership.status]}>
                      {membershipStatusLabels[membership.status]}
                    </Badge>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <Detail
                      label={t('Visits')}
                      value={membershipVisits(membership)}
                    />
                    <Detail
                      label={t('Payment')}
                      value={membershipPayment(membership)}
                    />
                    <Detail
                      label={t('Price')}
                      value={formatMoney(membership.price)}
                    />
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {membership.status === 'pending' ? (
                      <Button
                        size="sm"
                        variant="success"
                        disabled={isConfirming}
                        onClick={() => onConfirmPayment(membership)}
                      >
                        {t('Confirm payment')}
                      </Button>
                    ) : null}
                    {['active', 'expired', 'cancelled'].includes(
                      membership.status
                    ) ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!canAssign}
                        onClick={() => onRenew(membership)}
                      >
                        {t('Renew')}
                      </Button>
                    ) : null}
                    {membership.status !== 'cancelled' ? (
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={isCancelling}
                        onClick={() => onCancelMembership(membership)}
                      >
                        {t('Cancel')}
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    ) : null}
  </Drawer>
);
