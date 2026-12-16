import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowIcon } from '@/components/landing/ArrowIcon';
import { formatMoney } from '@/utils/format';
import { englishLimit } from '@/utils/limits';
import type {
  GymSubscriptionCycle,
  PublicPlatformPlan,
} from '@gym/shared/types';

interface PricingCardProps {
  plan: PublicPlatformPlan;
  cycle: GymSubscriptionCycle;
  platformDomain: string;
  featured: boolean;
}

const Line: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <li className="flex items-start gap-3 text-sm leading-relaxed text-bone/70">
    <span
      aria-hidden
      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-signal"
    />
    <span>{children}</span>
  </li>
);

// One tier: the recurring price, the one-time setup fee and what the gym gets.
export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  cycle,
  platformDomain,
  featured,
}) => {
  const price = cycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
  const yearlySaving = plan.monthlyPrice * 12 - plan.yearlyPrice;

  return (
    <article
      className={`flex flex-col rounded-3xl border p-7 md:p-9 ${
        featured
          ? 'border-signal/60 bg-white/[0.04]'
          : 'border-white/10 bg-white/[0.02]'
      }`}
    >
      <h3 className="text-xl font-semibold tracking-tight text-bone">
        {plan.name}
      </h3>
      <p className="mt-6 flex items-baseline gap-2">
        <span className="text-[2.6rem] font-semibold leading-none tracking-[-0.04em] text-bone">
          {formatMoney(price, plan.currency)}
        </span>
        <span className="text-sm text-bone/50">
          / {cycle === 'monthly' ? 'month' : 'year'}
        </span>
      </p>
      <p className="mt-2 h-5 text-xs text-signal">
        {cycle === 'yearly' && yearlySaving > 0
          ? `You save ${formatMoney(yearlySaving, plan.currency)} a year`
          : ''}
      </p>

      <div className="mt-6 rounded-2xl border border-white/10 px-4 py-3">
        <p className="text-xs uppercase tracking-[0.18em] text-bone/45">
          One-time setup
        </p>
        <p className="mt-1 text-lg font-semibold text-bone">
          {plan.setupFee > 0
            ? formatMoney(plan.setupFee, plan.currency)
            : 'Free'}
        </p>
      </div>

      <ul className="mt-6 space-y-3">
        <Line>Hosting, database, backups and updates, all run for you</Line>
        <Line>{englishLimit(plan.maxLocations, 'location', 'locations')}</Line>
        <Line>
          Your gym at{' '}
          <span className="text-bone">yourgym.{platformDomain}</span>
        </Line>
        <Line>
          Your own domain, like{' '}
          <span className="text-bone">healthfit.yourgym.com</span>, for{' '}
          <span className="text-bone">
            {plan.customDomainMonthlyPrice > 0
              ? `+${formatMoney(plan.customDomainMonthlyPrice, plan.currency)} / month`
              : 'free'}
          </span>
        </Line>
      </ul>

      <Link
        to={`/sign-up?plan=${plan.id}&cycle=${cycle}`}
        className={`group mt-8 inline-flex items-center justify-between rounded-full border px-6 py-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 ${
          featured
            ? 'border-signal bg-signal text-ink hover:opacity-90'
            : 'border-white/20 text-bone hover:border-signal hover:bg-signal hover:text-ink'
        }`}
      >
        Start with {plan.name}
        <ArrowIcon />
      </Link>
    </article>
  );
};
