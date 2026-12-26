import React from 'react';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { planLabel } from '@/components/membership-plans/planLabel';
import { Button } from '@/components/ui/Button';
import { t } from '@/i18n';
import { formatMoney } from '@/utils/format';
import type { MembershipPlan } from '@gym/shared/types';

interface OfferDiscountControlsProps {
  available: MembershipPlan[];
  chosenCount: number;
  canApply: boolean;
  discount: number;
  onDiscountChange: (discount: number) => void;
  onAdd: (plan: MembershipPlan) => void;
  onAddAll: () => void;
  onApply: () => void;
}

export const OfferDiscountControls: React.FC<OfferDiscountControlsProps> = ({
  available,
  chosenCount,
  canApply,
  discount,
  onDiscountChange,
  onAdd,
  onAddAll,
  onApply,
}) => {
  if (!available.length && !chosenCount) return null;
  const validDiscount =
    Number.isFinite(discount) && discount >= 1 && discount <= 99;

  return (
    <div className="grid gap-3 rounded-lg border border-white/10 p-3">
      <div className="w-28">
        <FormField id="offerDiscount" label={t('Discount (%)')}>
          <input
            id="offerDiscount"
            type="number"
            min={1}
            max={99}
            className={fieldInputClass}
            value={discount}
            onChange={(event) => onDiscountChange(Number(event.target.value))}
          />
        </FormField>
      </div>
      {!validDiscount ? (
        <p className="text-xs text-danger">
          {t('Enter a discount between 1% and 99%.')}
        </p>
      ) : null}
      {available.length > 0 ? (
        <select
          aria-label={t('Add a plan')}
          className={fieldInputClass}
          value=""
          disabled={!validDiscount}
          onChange={(event) => {
            const plan = available.find(
              (item) => item.id === event.target.value
            );
            if (plan) onAdd(plan);
          }}
        >
          <option value="">{t('+ Add a plan')}</option>
          {available.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {planLabel(plan)} — {formatMoney(plan.price)}
            </option>
          ))}
        </select>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {available.length > 0 ? (
          <Button
            variant="secondary"
            icon="plus"
            disabled={!validDiscount}
            onClick={onAddAll}
          >
            {t('Add all plans')}
          </Button>
        ) : null}
        {chosenCount > 0 ? (
          <Button
            variant="secondary"
            disabled={!validDiscount || !canApply}
            onClick={onApply}
          >
            {t('Apply discount to selected plans')}
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-bone/45">
        {t(
          'New plans use this discount. Apply it again to update selected plans, or edit their prices directly.'
        )}
      </p>
    </div>
  );
};
