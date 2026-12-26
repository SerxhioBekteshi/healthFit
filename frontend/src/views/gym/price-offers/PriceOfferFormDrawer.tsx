import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { Drawer } from '@/components/ui/Drawer';
import { t } from '@/i18n';
import type { MembershipPlan, PriceOffer } from '@gym/shared/types';
import {
  priceOfferFormSchema,
  type PriceOfferFormValues,
} from '@gym/shared/validation/price-offers';
import { OfferInclusionsFields } from './OfferInclusionsFields';
import { OfferDatesFields } from './OfferDatesFields';
import { OfferPlanControls } from './OfferPlanControls';
import { OfferPalettePicker } from './OfferPalettePicker';
import { OfferPlanItemRow } from './OfferPlanItemRow';
import { OfferPreview } from './OfferPreview';
import { discountedPrice } from './discountedPrice';
import { groupOfferItems, groupOfferPlans } from './planGroups';

interface PriceOfferFormDrawerProps {
  isOpen: boolean;
  offer: PriceOffer | null;
  paletteAvailable: boolean;
  sharedPrices: boolean;
  plans: MembershipPlan[];
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: PriceOfferFormValues) => Promise<void>;
  onClose: () => void;
}

const isoDay = (offsetDays: number): string =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const PriceOfferFormDrawer: React.FC<PriceOfferFormDrawerProps> = ({
  isOpen,
  offer,
  paletteAvailable,
  sharedPrices,
  plans,
  isPending,
  serverError,
  onSubmit,
  onClose,
}) => {
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<
    z.input<typeof priceOfferFormSchema>,
    unknown,
    PriceOfferFormValues
  >({
    resolver: zodResolver(priceOfferFormSchema),
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  useEffect(() => {
    if (isOpen) {
      reset(
        offer
          ? {
              name: offer.name,
              inclusions: offer.inclusions,
              inclusionIcons: offer.inclusionIcons,
              paletteId: offer.paletteId,
              startDate: offer.startDate,
              endDate: offer.endDate,
              items: offer.items.map((item) => ({
                planId: item.planId,
                price: item.price,
              })),
            }
          : {
              name: '',
              inclusions: [],
              inclusionIcons: [],
              paletteId: 'silver_gold',
              startDate: isoDay(0),
              endDate: isoDay(30),
              items: [],
            }
      );
    }
  }, [offer, isOpen, reset]);

  const chosen = watch('items') ?? [];
  const inclusions = watch('inclusions') ?? [];
  const inclusionIcons = watch('inclusionIcons') ?? [];
  const paletteId = watch('paletteId') ?? 'silver_gold';
  const name = watch('name');
  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const groups = groupOfferPlans(plans, sharedPrices);
  const selected = groupOfferItems(chosen, groups);
  const available = groups
    .map((group) =>
      group.filter(
        (plan) =>
          plan.isActive &&
          !chosen.some((item) => item.planId === plan.id)
      )
    )
    .filter((group) => group.length > 0);

  const applyDiscount = (discount: number): void => {
    chosen.forEach((item, index) => {
      const plan = planById.get(item.planId);
      if (plan) {
        setValue(
          `items.${index}.price`,
          discountedPrice(plan.price, discount),
          {
            shouldDirty: true,
            shouldValidate: true,
          }
        );
      }
    });
  };

  const itemsError = errors.items?.root?.message ?? errors.items?.message;

  return (
    <Drawer
      isOpen={isOpen}
      title={offer ? t('Edit Offer') : t('New Offer')}
      description={t(
        'Set your own package price; it can be above or below the regular price. Discounts are optional.'
      )}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={offer ? t('Update offer') : t('Create offer')}
      isPending={isPending}
      serverError={serverError}
      size="lg"
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <FormField
          id="offerName"
          label={t('Offer name')}
          error={errors.name?.message}
        >
          <input
            id="offerName"
            className={fieldInputClass}
            placeholder={t("New Year's Eve")}
            {...register('name')}
          />
        </FormField>

        <OfferDatesFields
          register={register}
          startError={errors.startDate?.message}
          endError={errors.endDate?.message}
        />

        <fieldset className="grid gap-3">
          <legend className="mb-1.5 text-sm font-medium text-bone/70">
            {t('Plans in this offer')}
          </legend>

          {selected.map(({ item, index, pairedIndex }) => {
            const plan = planById.get(item.planId);
            return (
              <OfferPlanItemRow
                key={fields[index]?.id ?? item.planId}
                index={index}
                pairedIndex={pairedIndex}
                plan={plan}
                register={register}
                setValue={setValue}
                error={
                  errors.items?.[index]?.price?.message ??
                  (pairedIndex === null
                    ? undefined
                    : errors.items?.[pairedIndex]?.price?.message)
                }
                onRemove={() =>
                  remove(
                    pairedIndex === null
                      ? index
                      : [index, pairedIndex].sort((a, b) => b - a)
                  )
                }
              />
            );
          })}

          {fields.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/15 px-4 py-6 text-center text-sm text-bone/50">
              {t('Add the plans this offer applies to.')}
            </p>
          ) : null}
          {itemsError ? (
            <p className="text-xs text-danger">{t(itemsError)}</p>
          ) : null}

          <OfferPlanControls
            available={available}
            sharedPrices={sharedPrices}
            chosenCount={chosen.length}
            canApply={chosen.every((item) => planById.has(item.planId))}
            onAdd={(group) =>
              append(
                group.map((plan) => ({
                  planId: plan.id,
                  price: plan.price,
                }))
              )
            }
            onApply={applyDiscount}
          />
        </fieldset>
        <OfferInclusionsFields
          inclusions={inclusions}
          inclusionIcons={inclusionIcons}
          errors={errors.inclusions}
          iconErrors={errors.inclusionIcons}
          onChange={(next, icons) => {
            setValue('inclusions', next, {
              shouldDirty: true,
              shouldValidate: true,
            });
            setValue('inclusionIcons', icons, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
        />
        <OfferPalettePicker
          available={paletteAvailable}
          value={paletteId}
          onChange={(next) =>
            setValue('paletteId', next, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
        <OfferPreview
          name={name || ''}
          startDate={startDate || ''}
          endDate={endDate || ''}
          items={chosen}
          plans={plans}
          inclusions={inclusions}
          inclusionIcons={inclusionIcons}
          paletteId={paletteId}
          sharedPrices={sharedPrices}
        />
      </form>
    </Drawer>
  );
};
