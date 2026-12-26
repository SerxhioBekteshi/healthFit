import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { planLabel } from '@/components/membership-plans/planLabel';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { getCurrency, t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import type { MembershipPlan, PriceOffer } from '@gym/shared/types';
import {
  priceOfferFormSchema,
  type PriceOfferFormValues,
} from '@gym/shared/validation/price-offers';
import { OfferInclusionsFields } from './OfferInclusionsFields';
import { OfferDatesFields } from './OfferDatesFields';
import { OfferDiscountControls } from './OfferDiscountControls';
import { OfferPalettePicker } from './OfferPalettePicker';
import { OfferPreview } from './OfferPreview';
import { discountedPrice } from './discountedPrice';

interface PriceOfferFormDrawerProps {
  isOpen: boolean;
  offer: PriceOffer | null;
  paletteAvailable: boolean;
  plans: MembershipPlan[];
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: PriceOfferFormValues) => Promise<void>;
  onClose: () => void;
}

const DEFAULT_DISCOUNT = 10;

const isoDay = (offsetDays: number): string =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const PriceOfferFormDrawer: React.FC<PriceOfferFormDrawerProps> = ({
  isOpen,
  offer,
  paletteAvailable,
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
  const [discount, setDiscount] = useState(DEFAULT_DISCOUNT);

  useEffect(() => {
    if (isOpen) {
      reset(
        offer
          ? {
              name: offer.name,
              inclusions: offer.inclusions,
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
              paletteId: 'silver_gold',
              startDate: isoDay(0),
              endDate: isoDay(30),
              items: [],
            }
      );
      setDiscount(DEFAULT_DISCOUNT);
    }
  }, [offer, isOpen, reset]);

  const chosen = watch('items') ?? [];
  const inclusions = watch('inclusions') ?? [];
  const paletteId = watch('paletteId') ?? 'silver_gold';
  const name = watch('name');
  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const available = plans.filter(
    (plan) =>
      plan.isActive &&
      plan.price >= 0.02 &&
      !chosen.some((item) => item.planId === plan.id)
  );

  const addAll = (): void => {
    for (const plan of available) {
      append({ planId: plan.id, price: discountedPrice(plan.price, discount) });
    }
  };

  const applyDiscount = (): void => {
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
        'Create an optional package for these plans. Set a custom price for its perks; the standard plan stays available.'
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

          {fields.map((field, index) => {
            const plan = planById.get(chosen[index]?.planId ?? field.planId);
            return (
              <div
                key={field.id}
                className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-bone">
                      {plan ? planLabel(plan) : t('Plan no longer available')}
                    </p>
                    {plan ? (
                      <p className="mt-0.5 text-xs text-bone/50">
                        {t('Regular price {{price}}', {
                          price: formatMoney(plan.price),
                        })}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="trash"
                    aria-label={t('Remove from offer')}
                    onClick={() => remove(index)}
                  />
                </div>
                <input type="hidden" {...register(`items.${index}.planId`)} />
                <div className="mt-2">
                  <FormField
                    id={`offer-price-${index}`}
                    label={t('Package price ({{currency}})', {
                      currency: getCurrency(),
                    })}
                    error={errors.items?.[index]?.price?.message}
                  >
                    <input
                      id={`offer-price-${index}`}
                      type="number"
                      min={0}
                      step="any"
                      className={fieldInputClass}
                      {...register(`items.${index}.price`, {
                        valueAsNumber: true,
                      })}
                    />
                  </FormField>
                </div>
              </div>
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

          <OfferDiscountControls
            available={available}
            chosenCount={chosen.length}
            canApply={chosen.every((item) => planById.has(item.planId))}
            discount={discount}
            onDiscountChange={setDiscount}
            onAdd={(plan) =>
              append({
                planId: plan.id,
                price: discountedPrice(plan.price, discount),
              })
            }
            onAddAll={addAll}
            onApply={applyDiscount}
          />
        </fieldset>
        <OfferInclusionsFields
          inclusions={inclusions}
          errors={errors.inclusions}
          onChange={(next) =>
            setValue('inclusions', next, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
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
          paletteId={paletteId}
        />
      </form>
    </Drawer>
  );
};
