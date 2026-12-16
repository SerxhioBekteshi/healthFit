import React from 'react';
import { DomainDnsPanel } from '@/components/common/DomainDnsPanel';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMyBilling } from '@/hooks/gym-subscriptions';
import { t } from '@/i18n';
import {
  subscriptionCycleLabels,
  subscriptionStatusLabels,
  subscriptionStatusTone,
} from '@/utils/constants/labels';
import { formatDateTime, formatDay, formatMoney } from '@/utils/format';
import { limitText } from '@/utils/limits';
import type { GymAddress, GymSubscription } from '@gym/shared/types';

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex items-start justify-between gap-6 py-2.5 text-sm">
    <dt className="text-bone/55">{label}</dt>
    <dd className="text-right font-medium text-bone">{children}</dd>
  </div>
);

const Usage: React.FC<{
  label: string;
  used: number;
  limit: number | null;
}> = ({ label, used, limit }) => (
  <Row label={label}>
    {used} / {limitText(limit)}
  </Row>
);

const SubscriptionTerms: React.FC<{ subscription: GymSubscription }> = ({
  subscription,
}) => {
  const { currency } = subscription;
  const cycle = subscriptionCycleLabels[subscription.cycle].toLowerCase();
  return (
    <>
      <div className="flex items-center gap-3">
        <p className="text-lg font-semibold text-bone">
          {subscription.planName}
        </p>
        <Badge tone={subscriptionStatusTone[subscription.status]}>
          {subscriptionStatusLabels[subscription.status]}
        </Badge>
      </div>
      <dl className="mt-3 divide-y divide-white/[0.07]">
        <Row label={t('Plan price ({{cycle}})', { cycle })}>
          {formatMoney(subscription.price, currency)}
        </Row>
        <Row label={t('One-time setup fee')}>
          {subscription.setupFee > 0
            ? `${formatMoney(subscription.setupFee, currency)} · ${
                subscription.setupFeePaid ? t('Paid') : t('Not paid yet')
              }`
            : t('None')}
        </Row>
        <Row label={t('Own domain add-on ({{cycle}})', { cycle })}>
          {subscription.customDomainPrice === null
            ? t('Not included')
            : formatMoney(subscription.customDomainPrice, currency)}
        </Row>
        <Row label={t('Next payment')}>
          {subscription.amountDue > 0
            ? `${formatMoney(subscription.amountDue, currency)} · ${formatDay(subscription.nextPaymentDue)}`
            : t('Nothing to pay')}
        </Row>
        <Usage
          label={t('Locations')}
          used={subscription.locations}
          limit={subscription.maxLocations}
        />
      </dl>
    </>
  );
};

const Address: React.FC<{
  address: GymAddress;
  isVerifying: boolean;
  onVerify: () => void;
}> = ({ address, isVerifying, onVerify }) => (
  <div className="mt-6 border-t border-white/[0.07] pt-5">
    <h3 className="font-semibold text-bone">
      {t('Where your members find you')}
    </h3>
    <dl className="mt-2 divide-y divide-white/[0.07]">
      <Row label={t('Platform address')}>
        {address.subdomain
          ? `${address.subdomain}.${address.platformDomain}`
          : t('Not set yet')}
      </Row>
      <Row label={t('Own domain')}>{address.customDomain || t('None')}</Row>
    </dl>
    {address.customDomain && address.customDomainDns ? (
      <div className="mt-3">
        <DomainDnsPanel
          domain={address.customDomain}
          status={address.customDomainStatus}
          dns={address.customDomainDns}
          isVerifying={isVerifying}
          onVerify={onVerify}
        />
      </div>
    ) : null}
    {!address.customDomain && !address.customDomainAddon ? (
      <p className="mt-3 text-sm text-bone/55">
        {t(
          'Want your own domain, like yourgym.com? Ask the platform to add the custom domain add-on to your plan. Members can keep using your platform address.'
        )}
      </p>
    ) : null}
    {!address.customDomain && address.customDomainAddon ? (
      <p className="mt-3 text-sm text-bone/55">
        {t(
          'Your plan includes your own domain. Tell the platform which domain you want and the DNS records will appear here.'
        )}
      </p>
    ) : null}
  </div>
);

// What the gym pays the platform (read only; the platform sets the terms) and where it is reached.
export const PlanBillingCard: React.FC = () => {
  const { billing, isLoading, error, verifyOwnDomain } = useMyBilling();

  return (
    <Card className="lg:col-span-2">
      <h2 className="font-semibold text-bone">{t('Plan and billing')}</h2>
      <p className="mt-1 text-sm text-bone/55">
        {t(
          'What your gym pays the platform for hosting, and the address it is reached at.'
        )}
      </p>

      {error ? <Alert className="mt-4">{error.message}</Alert> : null}
      {isLoading ? <Skeleton className="mt-4 h-48" /> : null}

      {billing ? (
        <div className="mt-4">
          {billing.subscription ? (
            <SubscriptionTerms subscription={billing.subscription} />
          ) : (
            <p className="text-sm text-bone/55">
              {t('No plan has been set up for your gym yet.')}
            </p>
          )}

          <Address
            address={billing.address}
            isVerifying={verifyOwnDomain.isPending}
            onVerify={() => verifyOwnDomain.mutate()}
          />

          {billing.payments.length > 0 ? (
            <div className="mt-6 border-t border-white/[0.07] pt-5">
              <h3 className="font-semibold text-bone">
                {t('Recent payments')}
              </h3>
              <ul className="mt-2 divide-y divide-white/[0.07]">
                {billing.payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex items-center justify-between gap-6 py-2.5 text-sm"
                  >
                    <span className="text-bone/55">
                      {formatDateTime(payment.paidAt)}
                    </span>
                    <span className="font-medium text-bone">
                      {formatMoney(payment.amount, payment.currency)}
                      {payment.setupFeeAmount > 0
                        ? ` (${t('includes setup fee')})`
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
};
