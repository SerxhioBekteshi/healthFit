import React from 'react';
import { formatMoney } from '@/utils/format';
import type { MembershipPlan } from '@gym/shared/types';

// The standard plan price; optional packages are shown on their own cards.
export const PlanPrice: React.FC<{
  plan: MembershipPlan;
}> = ({ plan }) => (
  <p className="text-xl font-semibold tabular-nums text-bone">
    {formatMoney(plan.price)}
  </p>
);
