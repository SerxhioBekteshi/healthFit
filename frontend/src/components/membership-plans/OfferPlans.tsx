import React from 'react';
import { planLabel } from '@/components/membership-plans/planLabel';
import type { OfferGroup } from '@/components/membership-plans/offerGroups';
import { OfferBoard } from '@/components/price-offers/OfferBoard';
import type { MembershipPlan, PlanOffer } from '@gym/shared/types';

interface OfferPlansProps {
  group: OfferGroup;
  onSelect?: (plan: MembershipPlan, offer: PlanOffer) => void;
  disabled?: boolean;
}

export const OfferPlans: React.FC<OfferPlansProps> = ({
  group,
  onSelect,
  disabled,
}) => (
  <OfferBoard
    name={group.offer.name}
    startDate={group.offer.startDate}
    endDate={group.offer.endDate}
    inclusions={group.offer.inclusions}
    inclusionIcons={group.offer.inclusionIcons}
    paletteId={group.offer.paletteId}
    disabled={disabled}
    items={group.items.map(({ plan, price }) => ({
      id: plan.id,
      label: planLabel(plan),
      regularPrice: plan.price,
      price,
      onSelect: onSelect
        ? () => onSelect(plan, { ...group.offer, price })
        : undefined,
    }))}
  />
);
