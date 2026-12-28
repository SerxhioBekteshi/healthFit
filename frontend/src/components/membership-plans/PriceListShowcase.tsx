import React from 'react';
import { ExtraPlans } from '@/components/membership-plans/ExtraPlans';
import { groupOffers } from '@/components/membership-plans/offerGroups';
import { OfferPlans } from '@/components/membership-plans/OfferPlans';
import { PhotoGallery } from '@/components/membership-plans/PhotoGallery';
import { PriceListNotes } from '@/components/membership-plans/PriceListNotes';
import { PriceMatrix } from '@/components/membership-plans/PriceMatrix';
import { t } from '@/i18n';
import type {
  MembershipPlan,
  PlanOffer,
  PriceListPhoto,
} from '@gym/shared/types';

interface PriceListShowcaseProps {
  plans: MembershipPlan[];
  notes: string[];
  photos: PriceListPhoto[];
  // Omit for a read-only price list; with it every price becomes a subscribe button.
  onSelectPlan?: (plan: MembershipPlan, offer?: PlanOffer) => void;
  disabled?: boolean;
  renderExtraAction?: (plan: MembershipPlan) => React.ReactNode;
}

// Optional packages appear above the unchanged standard price list.
export const PriceListShowcase: React.FC<PriceListShowcaseProps> = ({
  plans,
  notes,
  photos,
  onSelectPlan,
  disabled,
  renderExtraAction,
}) => {
  const offers = groupOffers(plans);
  const action = renderExtraAction ?? (() => null);

  return (
    <div className="space-y-8">
      {offers.map((group) => (
        <div
          key={group.offer.id}
          className={group.items.length === 1 ? 'mx-auto max-w-xl' : 'mx-auto max-w-2xl'}
        >
          <OfferPlans
            group={group}
            onSelect={onSelectPlan}
            disabled={disabled}
          />
        </div>
      ))}
      <PriceMatrix plans={plans} onSelect={onSelectPlan} disabled={disabled} />

      <PriceListNotes notes={notes} />

      <ExtraPlans
        plans={plans.filter((plan) => plan.isActive)}
        title={t('Passes and extras')}
        renderAction={action}
      />

      <PhotoGallery photos={photos} />
    </div>
  );
};
