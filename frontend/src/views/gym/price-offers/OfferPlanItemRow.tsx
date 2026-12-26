import React from 'react';
import type { UseFormRegister, UseFormSetValue } from 'react-hook-form';
import type { z } from 'zod';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { planLabel } from '@/components/membership-plans/planLabel';
import { describePlan } from '@/components/membership-plans/SubscribeDialog';
import { Button } from '@/components/ui/Button';
import { getCurrency, t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import type { MembershipPlan } from '@gym/shared/types';
import { priceOfferFormSchema } from '@gym/shared/validation/price-offers';

interface OfferPlanItemRowProps {
  index: number;
  pairedIndex: number | null;
  plan: MembershipPlan | undefined;
  error?: string;
  onRemove: () => void;
  register: UseFormRegister<z.input<typeof priceOfferFormSchema>>;
  setValue: UseFormSetValue<z.input<typeof priceOfferFormSchema>>;
}

export const OfferPlanItemRow: React.FC<OfferPlanItemRowProps> = ({
  index,
  pairedIndex,
  plan,
  error,
  onRemove,
  register,
  setValue,
}) => (
  <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-bone">
          {plan
            ? pairedIndex !== null
              ? describePlan(plan)
              : planLabel(plan)
            : t('Plan no longer available')}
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
        onClick={onRemove}
      />
    </div>
    <input type="hidden" {...register(`items.${index}.planId`)} />
    <div className="mt-2">
      <FormField
        id={`offer-price-${index}`}
        label={t('Package price ({{currency}})', {
          currency: getCurrency(),
        })}
        error={error}
      >
        <input
          id={`offer-price-${index}`}
          type="number"
          min={0}
          step="any"
          className={fieldInputClass}
          {...register(`items.${index}.price`, {
            valueAsNumber: true,
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
              if (pairedIndex !== null) {
                setValue(
                  `items.${pairedIndex}.price`,
                  event.target.valueAsNumber,
                  { shouldDirty: true, shouldValidate: true }
                );
              }
            },
          })}
        />
      </FormField>
    </div>
  </div>
);
