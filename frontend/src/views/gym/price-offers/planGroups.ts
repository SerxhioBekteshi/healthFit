import { isTermPlan } from '@/components/membership-plans/priceTable';
import type { MembershipPlan } from '@gym/shared/types';

export const groupOfferPlans = (
  plans: MembershipPlan[],
  sharedPrices: boolean
): MembershipPlan[][] => {
  if (!sharedPrices) return plans.map((plan) => [plan]);

  const groups: MembershipPlan[][] = [];
  const seen = new Set<string>();
  for (const plan of plans) {
    if (seen.has(plan.id)) continue;
    const counterpart = isTermPlan(plan)
      ? plans.find(
          (other) =>
            other.gender !== plan.gender &&
            other.type === plan.type &&
            other.weeklyVisits === plan.weeklyVisits &&
            other.durationDays === plan.durationDays &&
            other.visitCount === plan.visitCount &&
            other.price === plan.price &&
            other.isActive === plan.isActive
        )
      : undefined;
    const group = counterpart
      ? [plan, counterpart].sort((a, b) =>
          a.gender === 'male' ? -1 : b.gender === 'male' ? 1 : 0
        )
      : [plan];
    groups.push(group);
    group.forEach((item) => seen.add(item.id));
  }
  return groups;
};

export const groupOfferItems = <T extends { planId: string; price: number }>(
  items: T[],
  groups: MembershipPlan[][]
): { item: T; index: number; pairedIndex: number | null }[] => {
  const pairedIds = new Map(
    groups
      .filter((group) => group.length === 2)
      .flatMap(([first, second]) => [
        [first.id, second.id],
        [second.id, first.id],
      ])
  );
  const seen = new Set<number>();
  return items.flatMap((item, index) => {
    if (seen.has(index)) return [];
    const pairId = pairedIds.get(item.planId);
    const pairedIndex = pairId
      ? items.findIndex(
          (other) =>
            other.planId === pairId && Object.is(other.price, item.price)
        )
      : -1;
    seen.add(index);
    if (pairedIndex !== -1) seen.add(pairedIndex);
    return [{ item, index, pairedIndex: pairedIndex === -1 ? null : pairedIndex }];
  });
};
