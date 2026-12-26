import type { Membership } from '@gym/shared/types';
import { t } from '@/i18n';
import {
  paymentMethodLabels,
  weeklyVisitsLabel,
} from '@/utils/constants/labels';

export const groupMemberships = (
  memberships: Membership[]
): Map<string, Membership[]> => {
  const grouped = new Map<string, Membership[]>();
  for (const membership of memberships) {
    const rows = grouped.get(membership.clientId) ?? [];
    rows.push(membership);
    grouped.set(membership.clientId, rows);
  }
  return grouped;
};

export const summaryMembership = (
  memberships: Membership[]
): Membership | undefined =>
  memberships.find(
    (item) => item.status === 'active' && item.paymentStatus === 'paid'
  ) ??
  memberships
    .filter((item) => item.status === 'upcoming')
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ??
  memberships.find((item) => item.status === 'pending') ??
  memberships[0];

export const membershipVisits = (membership: Membership): string =>
  membership.planType === 'visit_based'
    ? t('{{n}} visits remaining', { n: membership.visitsRemaining })
    : membership.planType === 'personal_training'
      ? '—'
      : weeklyVisitsLabel(membership.weeklyVisits);

export const membershipPayment = (membership: Membership): string =>
  membership.paymentStatus === 'pending'
    ? `${paymentMethodLabels[membership.paymentMethod]} · ${t('Pending')}`
    : membership.paymentStatus === 'failed'
      ? `${paymentMethodLabels[membership.paymentMethod]} · ${t('payment failed')}`
      : paymentMethodLabels[membership.paymentMethod];
