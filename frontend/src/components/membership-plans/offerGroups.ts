import type { MembershipPlan, PlanOffer } from '@gym/shared/types';

export interface OfferGroup {
  offer: PlanOffer;
  items: { plan: MembershipPlan; price: number }[];
}

// Each package is its own card; the standard plans remain in the price list.
export const groupOffers = (plans: MembershipPlan[]): OfferGroup[] => {
  const active = plans.filter((plan) => plan.isActive);
  const groups = new Map<string, OfferGroup>();
  for (const plan of active) {
    for (const offer of plan.offers) {
      const group = groups.get(offer.id) ?? { offer, items: [] };
      group.items.push({ plan, price: offer.price });
      groups.set(offer.id, group);
    }
  }

  return [...groups.values()].sort((a, b) =>
    a.offer.endDate.localeCompare(b.offer.endDate)
  );
};
