import React, { useState } from 'react';
import { planLabel } from '@/components/membership-plans/planLabel';
import { OfferBoard } from '@/components/price-offers/OfferBoard';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useConfirm } from '@/hooks/confirm';
import { useGymTheme } from '@/hooks/gym-themes';
import { usePriceOffers } from '@/hooks/price-offers';
import { t } from '@/i18n';
import {
  priceOfferStatusLabels,
  priceOfferStatusTone,
} from '@/utils/constants/labels';
import { Section } from '@/views/gym/membership-plans/Section';
import type { MembershipPlan, PriceOffer } from '@gym/shared/types';
import type { PriceOfferFormValues } from '@gym/shared/validation/price-offers';
import { PriceOfferFormDrawer } from './PriceOfferFormDrawer';

interface PriceOffersSectionProps {
  plans: MembershipPlan[];
}

// Limited-time prices on top of the standard price list: one plan or a whole seasonal list.
export const PriceOffersSection: React.FC<PriceOffersSectionProps> = ({
  plans,
}) => {
  const {
    offers,
    isLoading,
    error,
    createOffer,
    updateOffer,
    setOfferActive,
    deleteOffer,
  } = usePriceOffers();
  const { confirm, dialog } = useConfirm();
  const { settings: themeSettings, error: themeError } = useGymTheme();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<PriceOffer | null>(null);

  const saveMutation = editing ? updateOffer : createOffer;
  const planById = new Map(plans.map((plan) => [plan.id, plan]));

  const openDrawer = (offer: PriceOffer | null): void => {
    createOffer.reset();
    updateOffer.reset();
    setEditing(offer);
    setIsDrawerOpen(true);
  };

  const onSubmit = async (values: PriceOfferFormValues): Promise<void> => {
    try {
      if (editing) {
        await updateOffer.mutateAsync({ offerId: editing.id, input: values });
      } else {
        await createOffer.mutateAsync(values);
      }
      setIsDrawerOpen(false);
    } catch {
      // The error is shown in the drawer through serverError.
    }
  };

  return (
    <Section
      title={t('Special offers')}
      hint={t(
        'A lower price for some plans during a period, for example New Year or a summer price list. Members see the offer next to the regular price.'
      )}
      action={
        <Button
          variant="secondary"
          icon="plus"
          disabled={plans.every((plan) => !plan.isActive)}
          onClick={() => openDrawer(null)}
        >
          {t('New offer')}
        </Button>
      }
    >
      {error ? <Alert className="mb-4">{error.message}</Alert> : null}
      {themeError ? <Alert className="mb-4">{themeError.message}</Alert> : null}
      {setOfferActive.error ? (
        <Alert className="mb-4">{setOfferActive.error.message}</Alert>
      ) : null}
      {deleteOffer.error ? (
        <Alert className="mb-4">{deleteOffer.error.message}</Alert>
      ) : null}

      {isLoading ? (
        <Skeleton className="h-32" />
      ) : offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center text-sm text-bone/50">
          {t('No offers yet. Create one for a holiday or a season.')}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className={offer.status === 'ended' ? 'opacity-60' : ''}
            >
              <OfferBoard
                name={offer.name}
                startDate={offer.startDate}
                endDate={offer.endDate}
                inclusions={offer.inclusions}
                paletteId={offer.paletteId}
                status={priceOfferStatusLabels[offer.status]}
                statusTone={priceOfferStatusTone[offer.status]}
                items={offer.items.map((item) => {
                  const plan = planById.get(item.planId);
                  return {
                    id: item.planId,
                    label: plan ? planLabel(plan) : item.planName,
                    regularPrice: item.regularPrice,
                    price: item.price,
                  };
                })}
                actions={
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon="pencil"
                      aria-label={t('Edit {{name}}', { name: offer.name })}
                      onClick={() => openDrawer(offer)}
                    />
                    {offer.status === 'ended' ? null : (
                      <Button
                        size="sm"
                        variant={offer.isActive ? 'warning' : 'success'}
                        disabled={setOfferActive.isPending}
                        onClick={() =>
                          setOfferActive.mutate({
                            offerId: offer.id,
                            isActive: !offer.isActive,
                          })
                        }
                      >
                        {offer.isActive ? t('Pause') : t('Resume')}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      icon="trash"
                      aria-label={t('Delete {{name}}', { name: offer.name })}
                      disabled={deleteOffer.isPending}
                      onClick={() =>
                        confirm({
                          title: t('Delete {{name}}?', { name: offer.name }),
                          description: t(
                            'Members who already bought at the offer price keep it. New purchases pay the regular price.'
                          ),
                          confirmLabel: t('Delete offer'),
                          tone: 'danger',
                          onConfirm: () => deleteOffer.mutate(offer.id),
                        })
                      }
                    />
                  </>
                }
              />
            </div>
          ))}
        </div>
      )}

      <PriceOfferFormDrawer
        isOpen={isDrawerOpen}
        offer={editing}
        paletteAvailable={themeSettings.available}
        plans={plans}
        isPending={saveMutation.isPending}
        serverError={saveMutation.error ? saveMutation.error.message : null}
        onSubmit={onSubmit}
        onClose={() => setIsDrawerOpen(false)}
      />
      {dialog}
    </Section>
  );
};
