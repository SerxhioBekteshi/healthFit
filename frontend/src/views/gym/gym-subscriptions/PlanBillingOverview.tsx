import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DomainDnsPanel } from '@/components/common/DomainDnsPanel';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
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
import { DemoRenewalModal } from './DemoRenewalModal';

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

const SubscriptionTerms: React.FC<{
  subscription: GymSubscription;
  checkoutMode: 'demo' | 'stripe' | 'unavailable';
  isStartingRenewal: boolean;
  onRenew: () => void;
}> = ({
  subscription,
  checkoutMode,
  isStartingRenewal,
  onRenew,
}) => {
  const { currency } = subscription;
  const cycle = subscriptionCycleLabels[subscription.cycle].toLowerCase();
  return (
    <>
      <Card className="relative overflow-hidden border-signal/25 bg-gradient-to-br from-panel via-graphite to-signal/10 !p-6 sm:!p-8 lg:col-span-2">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-signal/10 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-signal">
              <Icon name="badge" className="h-4 w-4" />
              {t('Your current plan')}
            </p>
            <h2 className="font-display text-3xl font-semibold text-bone sm:text-4xl">
              {subscription.planName}
            </h2>
            <div className="mt-3">
              <Badge tone={subscriptionStatusTone[subscription.status]}>
                {subscriptionStatusLabels[subscription.status]}
              </Badge>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-bone/55">
              {t('Plan price ({{cycle}})', { cycle })}
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-signal sm:text-4xl">
              {formatMoney(subscription.price, currency)}
            </p>
          </div>
        </div>
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-ink/40 px-4 py-3">
          <span className="text-sm text-bone/60">{t('Next payment')}</span>
          <span className="text-sm font-semibold tabular-nums text-bone">
            {subscription.amountDue > 0
              ? `${formatMoney(subscription.amountDue, currency)} · ${formatDay(subscription.nextPaymentDue)}`
              : t('Nothing to pay')}
          </span>
        </div>
        {subscription.renewalAvailable ? (
          <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-bone/65">
              {t('Renewal includes the plan, hosting, mobile access and any own-domain add-on. The setup fee is not charged again.')}
            </p>
            {checkoutMode === 'unavailable' ? (
              <Alert tone="warning">{t('Card checkout is not configured for this platform.')}</Alert>
            ) : (
              <Button loading={isStartingRenewal} onClick={onRenew}>
                {checkoutMode === 'demo'
                  ? t('Try demo card payment')
                  : t('Pay next period by card')}
              </Button>
            )}
          </div>
        ) : null}
      </Card>
      <Card className="!p-5 sm:!p-6">
        <h3 className="flex items-center gap-2 font-semibold text-bone">
          <Icon name="receipt" className="h-4 w-4 text-signal" />
          {t('Plan details')}
        </h3>
        <dl className="mt-3 divide-y divide-white/[0.07]">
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
          <Usage label={t('Locations')} used={subscription.locations} limit={subscription.maxLocations} />
        </dl>
      </Card>
    </>
  );
};

const Address: React.FC<{
  address: GymAddress;
  isVerifying: boolean;
  onVerify: () => void;
}> = ({ address, isVerifying, onVerify }) => (
  <Card className="!p-5 sm:!p-6">
    <h3 className="flex items-center gap-2 font-semibold text-bone">
      <Icon name="globe" className="h-4 w-4 text-signal" />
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
  </Card>
);

// What the gym pays the platform (read only; the platform sets the terms) and where it is reached.
export const PlanBillingOverview: React.FC = () => {
  const [demoOpen, setDemoOpen] = useState(false);
  const [params] = useSearchParams();
  const checkout = params.get('checkout');
  const sessionId = checkout === 'success' ? params.get('session_id') : null;
  const { billing, isLoading, error, verifyOwnDomain, startRenewal, demoRenewal } = useMyBilling(sessionId);
  const paymentConfirmed = billing?.payments.some(
    (payment) => payment.providerReference === sessionId
  ) ?? false;

  return (
    <div className="space-y-5">
      <DemoRenewalModal
        subscription={demoOpen ? billing?.subscription ?? null : null}
        isPending={demoRenewal.isPending}
        error={demoRenewal.error?.message ?? null}
        onSubmit={(card) => demoRenewal.mutate(card, { onSuccess: () => setDemoOpen(false) })}
        onClose={() => setDemoOpen(false)}
      />
      {error ? <Alert>{error.message}</Alert> : null}
      {billing?.suspendedForNonPayment ? (
        <Alert tone="warning">
          {t('Your gym and its members cannot use gym services until the overdue subscription is paid. Settle the payment to restore access.')}
        </Alert>
      ) : billing?.subscription?.paymentOverdue ? (
        <Alert tone="warning">
          {t('Your payment is overdue. You have 14 full days after the due date to pay before gym services and member access are disabled.')}
        </Alert>
      ) : null}
      {checkout === 'cancelled' ? (
        <Alert tone="info">{t('Checkout cancelled. No payment was recorded.')}</Alert>
      ) : null}
      {sessionId && billing ? (
        <Alert tone="info">
          {paymentConfirmed
            ? t('Your subscription payment has been confirmed.')
            : t('Your card payment is being confirmed. This page will refresh automatically.')}
        </Alert>
      ) : null}
      {isLoading ? <Skeleton className="h-52" /> : null}
      {billing ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {billing.subscription ? (
            <SubscriptionTerms
              subscription={billing.subscription}
              checkoutMode={billing.checkoutMode}
              isStartingRenewal={startRenewal.isPending || demoRenewal.isPending}
              onRenew={() => billing.checkoutMode === 'demo'
                ? setDemoOpen(true)
                : startRenewal.mutate()}
            />
          ) : (
            <Card className="!p-6 text-sm text-bone/55 lg:col-span-2">
              {t('No plan has been set up for your gym yet.')}
            </Card>
          )}

          <Address
            address={billing.address}
            isVerifying={verifyOwnDomain.isPending}
            onVerify={() => verifyOwnDomain.mutate()}
          />

          {billing.payments.length > 0 ? (
            <Card className="!p-5 sm:!p-6 lg:col-span-2">
              <h3 className="flex items-center gap-2 font-semibold text-bone">
                <Icon name="wallet" className="h-4 w-4 text-signal" />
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
                      {payment.providerReference.startsWith('DEMO-')
                        ? ` · ${t('Demo — no money transferred')}`
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
