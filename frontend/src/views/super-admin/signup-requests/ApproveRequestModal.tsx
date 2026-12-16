import React, { useEffect, useRef, useState } from 'react';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { t } from '@/i18n';
import { subscriptionCycleLabels } from '@/utils/constants/labels';
import { formatMoney } from '@/utils/format';
import { limitText } from '@/utils/limits';
import type {
  GymSubscriptionCycle,
  PlatformPlan,
  SignupRequest,
} from '@gym/shared/types';
import { termsFromPlan } from '@gym/shared/validation/gym-subscriptions';
import {
  COUNTRY_CURRENCIES,
  ownDomainFor,
  subdomainSchema,
} from '@gym/shared/validation/gyms';
import type { ApproveSignupRequestValues } from '@gym/shared/validation/signup-requests';

interface ApproveRequestModalProps {
  request: SignupRequest | null;
  plans: PlatformPlan[];
  platformDomain: string;
  isPending: boolean;
  serverError: string | null;
  onClose: () => void;
  onApprove: (input: ApproveSignupRequestValues) => void;
}

const today = (): string => new Date().toISOString().slice(0, 10);

// A starting point from the gym's name; the owner of the platform can change it.
const suggestSubdomain = (gymName: string): string => {
  const slug = gymName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
  return subdomainSchema.safeParse(slug).success ? slug : '';
};

export const ApproveRequestModal: React.FC<ApproveRequestModalProps> = ({
  request,
  plans,
  platformDomain,
  isPending,
  serverError,
  onClose,
  onApprove,
}) => {
  const [subdomain, setSubdomain] = useState('');
  const [planId, setPlanId] = useState('');
  const [cycle, setCycle] = useState<GymSubscriptionCycle>('monthly');
  const [startDate, setStartDate] = useState(today());
  const [customDomain, setCustomDomain] = useState(false);

  // Starts from what the owner asked for while applying; the platform can change any of it.
  const plansRef = useRef(plans);
  plansRef.current = plans;
  useEffect(() => {
    if (request) {
      const asked = plansRef.current.find(
        (item) =>
          item.id === request.planId &&
          item.isActive &&
          item.currency === COUNTRY_CURRENCIES[request.country]
      );
      setSubdomain(request.subdomain || suggestSubdomain(request.gymName));
      setPlanId(asked?.id ?? '');
      setCycle(request.cycle);
      setStartDate(today());
      setCustomDomain(asked !== undefined && request.customDomain !== '');
    }
  }, [request]);

  const currency = request ? COUNTRY_CURRENCIES[request.country] : null;
  const choosable = plans.filter(
    (plan) => plan.isActive && plan.currency === currency
  );
  const plan = choosable.find((item) => item.id === planId) ?? null;
  const terms = plan ? termsFromPlan(plan, cycle, customDomain) : null;
  const subdomainCheck = subdomainSchema.safeParse(subdomain);
  const subdomainError = subdomainCheck.success
    ? null
    : (subdomainCheck.error.issues[0]?.message ?? null);
  const firstPayment = terms
    ? terms.price + terms.setupFee + (terms.customDomainPrice ?? 0)
    : 0;

  return (
    <Modal
      isOpen={request !== null}
      size="lg"
      title={request ? t('Approve {{gym}}?', { gym: request.gymName }) : ''}
      description={
        request
          ? t(
              'This creates the gym and an admin account for {{name}} ({{email}}). They can sign in right away with the password they chose.',
              { name: request.ownerName, email: request.email }
            )
          : undefined
      }
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            variant="success"
            loading={isPending}
            disabled={subdomainError !== null}
            onClick={() =>
              onApprove({
                subdomain,
                subscription: plan
                  ? { planId: plan.id, cycle, startDate, customDomain }
                  : null,
              })
            }
          >
            {t('Approve')}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <FormField
          id="approve-subdomain"
          label={t('Subdomain')}
          hint={t('Leave empty to set it later.')}
          error={subdomainError ?? undefined}
        >
          <div className="flex items-center rounded-xl border border-white/10 bg-white/[0.04] transition focus-within:border-signal/60 focus-within:ring-2 focus-within:ring-signal/20">
            <input
              id="approve-subdomain"
              value={subdomain}
              onChange={(event) =>
                setSubdomain(event.target.value.trim().toLowerCase())
              }
              className="w-full rounded-l-xl border-0 bg-transparent px-3.5 py-2.5 text-sm text-bone outline-none placeholder:text-bone/30"
              placeholder="downtown"
            />
            <span className="whitespace-nowrap border-l border-white/10 px-2.5 py-2.5 text-xs text-bone/45">
              .{platformDomain}
            </span>
          </div>
        </FormField>

        <FormField
          id="approve-plan"
          label={t('Platform plan')}
          hint={t(
            'Pick a plan to start the subscription now, with its setup fee and limits. Or leave it and subscribe the gym later.'
          )}
        >
          <select
            id="approve-plan"
            className={fieldInputClass}
            value={planId}
            onChange={(event) => setPlanId(event.target.value)}
          >
            <option value="">{t('No plan yet')}</option>
            {choosable.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.currency})
              </option>
            ))}
          </select>
        </FormField>

        {plan && terms && currency ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <FormField id="approve-cycle" label={t('Cycle')}>
                <select
                  id="approve-cycle"
                  className={fieldInputClass}
                  value={cycle}
                  onChange={(event) =>
                    setCycle(event.target.value as GymSubscriptionCycle)
                  }
                >
                  {Object.entries(subscriptionCycleLabels).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </FormField>
              <FormField
                id="approve-start"
                label={t('First payment due')}
                hint={t('A gym still unpaid after the grace period is closed.')}
              >
                <input
                  id="approve-start"
                  type="date"
                  className={fieldInputClass}
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </FormField>
            </div>
            <label className="flex items-center gap-2 text-sm text-bone/80">
              <input
                type="checkbox"
                checked={customDomain}
                onChange={(event) => setCustomDomain(event.target.checked)}
              />
              {t('Custom domain add-on (the gym uses its own domain)')}
            </label>
            {customDomain && request ? (
              <p className="font-mono text-xs text-bone/60">
                {ownDomainFor(request.gymName) || '—'}
              </p>
            ) : null}
            <Alert tone="info">
              {t(
                'First payment: {{amount}} (setup fee {{fee}} included). Locations: {{locations}}.',
                {
                  amount: formatMoney(firstPayment, currency),
                  fee: formatMoney(terms.setupFee, currency),
                  locations: limitText(terms.maxLocations),
                }
              )}
            </Alert>
          </>
        ) : null}

        {serverError ? <Alert>{serverError}</Alert> : null}
      </div>
    </Modal>
  );
};
