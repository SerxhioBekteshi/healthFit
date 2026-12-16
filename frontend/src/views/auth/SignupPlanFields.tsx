import React, { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/common/FormField';
import { usePlatformOffer } from '@/hooks/platform-plans';
import { formatMoney } from '@/utils/format';
import { englishLimit } from '@/utils/limits';
import type { PublicPlatformPlan } from '@gym/shared/types';
import {
  COUNTRY_CODES,
  COUNTRY_CURRENCIES,
  ownDomainFor,
} from '@gym/shared/validation/gyms';
import type { SignupRequestValues } from '@gym/shared/validation/signup-requests';

interface SignupPlanFieldsProps {
  form: UseFormReturn<SignupRequestValues>;
}

const field = { translate: false } as const;

const optionClass = (selected: boolean): string =>
  `flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
    selected
      ? 'border-signal/70 bg-signal/[0.06]'
      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
  }`;

// Plan, billing cycle and address of a new gym. The tiers come from the platform's price list, in
// the money of the chosen country.
export const SignupPlanFields: React.FC<SignupPlanFieldsProps> = ({ form }) => {
  const { register, watch, setValue, getValues, formState } = form;
  const { errors } = formState;
  const { data: offer } = usePlatformOffer();
  const [params] = useSearchParams();
  const preselected = useRef(false);

  const country = watch('country');
  const planId = watch('planId');
  const cycle = watch('cycle');
  const ownDomain = watch('ownDomain');
  const gymName = watch('gymName');
  const currency = COUNTRY_CURRENCIES[country];
  const plans = offer?.plans.filter((plan) => plan.currency === currency) ?? [];
  const plan: PublicPlatformPlan | null =
    plans.find((item) => item.id === planId) ?? null;

  // A pricing card on the landing page links here with its plan; otherwise the first tier is chosen.
  // The plan always stays one that is sold in the country's currency.
  useEffect(() => {
    if (!offer) return;
    let wantedCountry = getValues('country');
    let wantedPlan = getValues('planId');
    if (!preselected.current) {
      preselected.current = true;
      const linked = offer.plans.find((item) => item.id === params.get('plan'));
      if (linked) {
        wantedPlan = linked.id;
        if (COUNTRY_CURRENCIES[wantedCountry] !== linked.currency) {
          wantedCountry =
            COUNTRY_CODES.find(
              (code) => COUNTRY_CURRENCIES[code] === linked.currency
            ) ?? wantedCountry;
          setValue('country', wantedCountry);
        }
      }
      if (params.get('cycle') === 'yearly') {
        setValue('cycle', 'yearly');
      }
    }
    const available = offer.plans.filter(
      (item) => item.currency === COUNTRY_CURRENCIES[wantedCountry]
    );
    if (!available.some((item) => item.id === wantedPlan)) {
      wantedPlan = available[0]?.id ?? null;
    }
    if (wantedPlan !== getValues('planId')) {
      setValue('planId', wantedPlan);
    }
  }, [offer, country, params, getValues, setValue]);

  useEffect(() => {
    if (!plan) {
      setValue('ownDomain', false);
    }
  }, [plan, setValue]);

  const periods = cycle === 'monthly' ? 1 : 12;
  const price = plan
    ? cycle === 'monthly'
      ? plan.monthlyPrice
      : plan.yearlyPrice
    : 0;
  const domainPrice =
    plan && ownDomain ? plan.customDomainMonthlyPrice * periods : 0;
  const platformDomain = offer?.platformDomain ?? '…';
  const ownDomainName = ownDomainFor(gymName) || 'healthfit.yourgym.com';

  return (
    <>
      {plans.length > 0 ? (
        <fieldset className="space-y-4">
          <legend className="mb-3 text-sm font-semibold text-bone">
            Your plan
          </legend>
          <p className="max-w-xl text-sm leading-relaxed text-bone/60">
            You pay a one-time setup fee, then a plan that covers hosting and
            the database. Prices are in {currency}.
          </p>
          <div className="inline-flex rounded-full border border-white/15 p-1">
            {(['monthly', 'yearly'] as const).map((value) => (
              <label
                key={value}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  cycle === value ? 'bg-signal text-ink' : 'text-bone/60'
                }`}
              >
                <input
                  type="radio"
                  value={value}
                  className="sr-only"
                  {...register('cycle')}
                />
                {value === 'monthly' ? 'Monthly' : 'Yearly'}
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {plans.map((item) => (
              <label key={item.id} className={optionClass(item.id === planId)}>
                <input
                  type="radio"
                  value={item.id}
                  checked={item.id === planId}
                  onChange={() => setValue('planId', item.id)}
                  className="mt-1"
                />
                <span className="text-sm">
                  <span className="block font-semibold text-bone">
                    {item.name}
                  </span>
                  <span className="block text-bone/80">
                    {formatMoney(
                      cycle === 'monthly'
                        ? item.monthlyPrice
                        : item.yearlyPrice,
                      item.currency
                    )}{' '}
                    / {cycle === 'monthly' ? 'month' : 'year'}
                  </span>
                  <span className="mt-1 block text-xs text-bone/50">
                    {englishLimit(item.maxLocations, 'location', 'locations')}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <fieldset className="grid gap-4">
        <legend className="mb-3 text-sm font-semibold text-bone">
          Your address
        </legend>
        <FormField
          id="subdomain"
          label="Address on our platform"
          hint="Your members open your gym here. Leave it empty and we will suggest one."
          error={errors.subdomain?.message}
          {...field}
        >
          <div className="flex items-center rounded-xl border border-white/10 bg-white/[0.04] transition focus-within:border-signal/60 focus-within:ring-2 focus-within:ring-signal/20">
            <input
              id="subdomain"
              placeholder="yourgym"
              className="w-full rounded-l-xl border-0 bg-transparent px-3.5 py-2.5 text-sm text-bone outline-none placeholder:text-bone/30"
              {...register('subdomain', {
                setValueAs: (value: string) => value.trim().toLowerCase(),
              })}
            />
            <span className="whitespace-nowrap border-l border-white/10 px-2.5 py-2.5 text-xs text-bone/45">
              .{platformDomain}
            </span>
          </div>
        </FormField>

        {plan ? (
          <div className="space-y-2">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-bone/80">
              <input
                type="checkbox"
                className="mt-1"
                checked={ownDomain}
                onChange={(event) =>
                  setValue('ownDomain', event.target.checked)
                }
              />
              <span>
                I want my own domain too:{' '}
                <span className="font-mono text-bone">{ownDomainName}</span>
                <span className="block text-xs text-bone/50">
                  {plan.customDomainMonthlyPrice > 0
                    ? `+${formatMoney(plan.customDomainMonthlyPrice, plan.currency)} per month. `
                    : ''}
                  The name follows your gym name. Without it, members use the
                  address above.
                </span>
              </span>
            </label>
            {errors.ownDomain?.message ? (
              <p className="text-xs text-red-400">{errors.ownDomain.message}</p>
            ) : null}
          </div>
        ) : null}
      </fieldset>

      {plan ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-bone/70">
          <p className="font-semibold text-bone">
            First payment:{' '}
            {formatMoney(price + plan.setupFee + domainPrice, plan.currency)}
          </p>
          <p className="mt-1 text-xs text-bone/50">
            {formatMoney(plan.setupFee, plan.currency)} one-time setup +{' '}
            {formatMoney(price, plan.currency)} for the first{' '}
            {cycle === 'monthly' ? 'month' : 'year'}
            {domainPrice > 0
              ? ` + ${formatMoney(domainPrice, plan.currency)} for your own domain`
              : ''}
            . After that {formatMoney(price + domainPrice, plan.currency)} every{' '}
            {cycle === 'monthly' ? 'month' : 'year'}. Nothing is charged until
            we approve your request.
          </p>
        </div>
      ) : null}
    </>
  );
};
