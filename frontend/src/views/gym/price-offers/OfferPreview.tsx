import React from 'react';
import { planLabel } from '@/components/membership-plans/planLabel';
import { OfferBoard } from '@/components/price-offers/OfferBoard';
import { t } from '@/i18n';
import type { MembershipPlan, PriceOfferPaletteId } from '@gym/shared/types';
import type { PriceOfferFormValues } from '@gym/shared/validation/price-offers';

interface OfferPreviewProps {
  name: string;
  startDate: string;
  endDate: string;
  items: PriceOfferFormValues['items'];
  plans: MembershipPlan[];
  inclusions: string[];
  paletteId: PriceOfferPaletteId;
}

export const OfferPreview: React.FC<OfferPreviewProps> = ({
  name,
  startDate,
  endDate,
  items,
  plans,
  inclusions,
  paletteId,
}) => {
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const previewItems = items.flatMap((item) => {
    const plan = planById.get(item.planId);
    return plan && Number.isFinite(item.price) && item.price > 0
      ? [
          {
            id: item.planId,
            label: planLabel(plan),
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
      paletteId={paletteId}
    />
  );
};
