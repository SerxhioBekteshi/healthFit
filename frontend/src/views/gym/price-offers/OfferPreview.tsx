import React from 'react';
import { planLabel } from '@/components/membership-plans/planLabel';
import { describePlan } from '@/components/membership-plans/SubscribeDialog';
import { OfferBoard } from '@/components/price-offers/OfferBoard';
import { t } from '@/i18n';
import type {
  MembershipPlan,
  OfferPerkIcon,
  PriceOfferPaletteId,
} from '@gym/shared/types';
import type { PriceOfferFormValues } from '@gym/shared/validation/price-offers';
import { groupOfferItems, groupOfferPlans } from './planGroups';

interface OfferPreviewProps {
  name: string;
  startDate: string;
  endDate: string;
  items: PriceOfferFormValues['items'];
  plans: MembershipPlan[];
  inclusions: string[];
  inclusionIcons: OfferPerkIcon[];
  paletteId: PriceOfferPaletteId;
  sharedPrices: boolean;
}

export const OfferPreview: React.FC<OfferPreviewProps> = ({
  name,
  startDate,
  endDate,
  items,
  plans,
  inclusions,
  inclusionIcons,
  paletteId,
  sharedPrices,
}) => {
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const previewItems = groupOfferItems(
    items,
    groupOfferPlans(plans, sharedPrices)
  ).flatMap(({ item, pairedIndex }) => {
    const plan = planById.get(item.planId);
    return plan && Number.isFinite(item.price) && item.price > 0
      ? [
          {
            id: item.planId,
            label: pairedIndex === null ? planLabel(plan) : describePlan(plan),
            regularPrice: plan.price,
            price: item.price,
          },
        ]
      : [];
  });
  if (!startDate || !endDate || previewItems.length === 0) return null;

  return (
    <OfferBoard
      name={name.trim() || t('New offer')}
      startDate={startDate}
      endDate={endDate}
      items={previewItems}
      inclusions={inclusions.filter((inclusion) => inclusion.trim())}
      inclusionIcons={inclusionIcons.filter((_, index) =>
        inclusions[index]?.trim()
      )}
      paletteId={paletteId}
    />
  );
};
