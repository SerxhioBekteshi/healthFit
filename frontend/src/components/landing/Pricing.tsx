import React, { useState } from 'react';
import { AccentText } from '@/components/landing/AccentText';
import { FadeUp } from '@/components/landing/FadeUp';
import { PricingCard } from '@/components/landing/PricingCard';
import { RevealLines } from '@/components/landing/RevealLines';
import { usePlatformOffer } from '@/hooks/platform-plans';
import type { CurrencyCode, GymSubscriptionCycle } from '@gym/shared/types';

const STEPS = [
  {
    index: '01',
    title: 'Set up once',
    body: 'We open your gym on the platform: your branding, your prices, your first members. A fraction of what a custom website costs, because the platform is already built and shared by every gym.',
  },
  {
    index: '02',
    title: 'Pay for hosting, monthly',
    body: 'Your plan covers hosting, database, backups, updates and support, so you never deal with servers. Pay monthly, or yearly for less.',
  },
  {
    index: '03',
    title: 'Choose your address',
    body: 'Every gym gets its own address on our domain. Want a domain of its own, like healthfit.yourgym.com? Add it for a small monthly fee, or start on ours and switch later.',
  },
];

const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  EUR: 'Euro',
  GBP: 'Pound',
  ALL: 'Lek',
};

const CURRENCY_ORDER: CurrencyCode[] = ['EUR', 'GBP', 'ALL'];

const CYCLES: { value: GymSubscriptionCycle; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

const Toggle: React.FC<{
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}> = ({ label, options, value, onChange }) => (
  <div
    role="group"
    aria-label={label}
    className="inline-flex rounded-full border border-white/15 p-1"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`rounded-full px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors ${
          option.value === value
            ? 'bg-signal text-ink'
            : 'text-bone/60 hover:text-bone'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

// The tiers come from the platform's own price list, so the landing page and the sign-up form
// always agree. It stays out of the way until they load.
export const Pricing: React.FC = () => {
  const { data } = usePlatformOffer();
  const [chosenCurrency, setCurrency] = useState<CurrencyCode | null>(null);
  const [cycle, setCycle] = useState<GymSubscriptionCycle>('monthly');

  const plans = data?.plans ?? [];
  const currencies = CURRENCY_ORDER.filter((code) =>
    plans.some((plan) => plan.currency === code)
  );
  const currency =
    chosenCurrency && currencies.includes(chosenCurrency)
      ? chosenCurrency
      : currencies[0];
  const visible = plans.filter((plan) => plan.currency === currency);

  return (
    <section
      id="pricing"
      className="relative bg-ink px-5 py-[16vh] sm:px-8 md:px-14 md:py-[22vh]"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr] md:gap-20">
          <FadeUp className="flex items-start gap-4 text-[0.7rem] uppercase tracking-[0.22em] text-bone/50">
            <span className="mt-2 h-px w-10 bg-signal" />
            Pricing
          </FadeUp>
          <RevealLines
            className="text-[clamp(2.2rem,5.6vw,5.2rem)] font-semibold leading-[1] tracking-[-0.04em] text-bone"
            lines={[
              'Your own gym platform,',
              <AccentText
                text="without the custom build."
                className="font-display font-normal italic text-signal"
              />,
            ]}
          />
        </div>

        <ol className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:mt-24 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.index} className="bg-ink p-7 md:p-9">
              <span className="font-display text-2xl italic text-signal">
                {step.index}
              </span>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-bone">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-bone/60">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        {visible.length > 0 && currency && data ? (
          <>
            <div className="mt-14 flex flex-wrap items-center gap-4">
              <Toggle
                label="Billing cycle"
                options={CYCLES}
                value={cycle}
                onChange={(value) => setCycle(value as GymSubscriptionCycle)}
              />
              {currencies.length > 1 ? (
                <Toggle
                  label="Currency"
                  options={currencies.map((code) => ({
                    value: code,
                    label: CURRENCY_LABELS[code],
                  }))}
                  value={currency}
                  onChange={(value) => setCurrency(value as CurrencyCode)}
                />
              ) : null}
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((plan, index) => (
                <PricingCard
                  key={plan.id}
                  plan={plan}
                  cycle={cycle}
                  platformDomain={data.platformDomain}
                  featured={visible.length > 1 && index === 1}
                />
              ))}
            </div>
            <p className="mt-6 max-w-2xl text-xs leading-relaxed text-bone/45">
              The setup fee is paid once, with your first payment. Prices are
              per gym. Every request is checked before a gym opens.
            </p>
          </>
        ) : null}
      </div>
    </section>
  );
};
