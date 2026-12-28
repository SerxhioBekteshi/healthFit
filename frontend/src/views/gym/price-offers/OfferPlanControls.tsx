import React, { useState } from 'react';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { planLabel } from '@/components/membership-plans/planLabel';
import {
  isTermPlan,
  sortFrequencies,
} from '@/components/membership-plans/priceTable';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { t } from '@/i18n';
import {
  genderLabels,
  genders,
  planTerms,
  weeklyVisitsLabel,
} from '@/utils/constants/labels';
import type { Gender, MembershipPlan } from '@gym/shared/types';

interface OfferPlanControlsProps {
  available: MembershipPlan[][];
  sharedPrices: boolean;
  chosenCount: number;
  canApply: boolean;
  onAdd: (plans: MembershipPlan[]) => void;
  onApply: (discount: number) => void;
}

export const OfferPlanControls: React.FC<OfferPlanControlsProps> = ({
  available,
  sharedPrices,
  chosenCount,
  canApply,
  onAdd,
  onApply,
}) => {
  const [gender, setGender] = useState<Gender>('male');
  const [frequency, setFrequency] = useState('');
  const [term, setTerm] = useState('');
  const [discount, setDiscount] = useState('');
  const allStandard = available.filter((group) => isTermPlan(group[0]));
  const standard = allStandard.filter(
    (group) =>
      sharedPrices || group[0].gender === gender
  );
  const frequencies = sortFrequencies(
    standard.map((group) => group[0].weeklyVisits)
  );
  const terms = planTerms.filter((item) =>
    standard.some(
      (group) =>
        group[0].weeklyVisits === Number(frequency) &&
        group[0].type === item.type
    )
  );
  const selected = standard.find(
    (group) =>
      group[0].weeklyVisits === Number(frequency) &&
      group[0].type === term
  );
  const extras = available.filter((group) => !isTermPlan(group[0]));
  const discountValue = Number(discount);
  const validDiscount =
    discount !== '' &&
    Number.isFinite(discountValue) &&
    discountValue >= 1 &&
    discountValue <= 99;

  if (!available.length && !chosenCount) return null;

  return (
    <div className="grid gap-3 rounded-lg border border-white/10 p-3">
      {!sharedPrices && allStandard.length > 0 ? (
        <FormField id="offerGender" label={t('For')}>
          <Select id="offerGender" label={t('For')} hideLabel value={gender}
            options={genders.map((value) => ({ value, label: genderLabels[value] }))}
            onChange={(value) => {
              setGender(value);
              setFrequency('');
              setTerm('');
            }} />
        </FormField>
      ) : null}

      {standard.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="offerFrequency" label={t('Times per week')}>
            <Select id="offerFrequency" label={t('Times per week')} hideLabel value={frequency}
              options={[{ value: '', label: t('Choose weekly visits') },
                ...frequencies.map((visits) => ({ value: String(visits), label: weeklyVisitsLabel(visits) }))]}
              onChange={(value) => {
                setFrequency(value);
                setTerm('');
              }} />
          </FormField>
          <FormField id="offerTerm" label={t('Membership period')}>
            <Select id="offerTerm" label={t('Membership period')} hideLabel value={term}
              disabled={frequency === ''} onChange={setTerm}
              options={[{ value: '', label: t('Choose a period') },
                ...terms.map((item) => ({ value: item.type, label: item.label }))]} />
          </FormField>
        </div>
      ) : null}
      {standard.length > 0 ? (
        <Button
          variant="secondary"
          icon="plus"
          disabled={!selected}
          onClick={() => {
            if (selected) {
              onAdd(selected);
              setFrequency('');
              setTerm('');
            }
          }}
        >
          {t('Add plan')}
        </Button>
      ) : null}

      {extras.length > 0 ? (
        <Select
          label={t('Add an extra plan')}
          value=""
          onChange={(value) => {
            const group = extras.find(
              (items) => items[0].id === value
            );
            if (group) onAdd(group);
          }}
          options={[{ value: '', label: t('Add an extra plan') },
            ...extras.map((group) => ({ value: group[0].id, label: planLabel(group[0]) }))]}
        />
      ) : null}

      {chosenCount > 0 ? (
        <details className="text-sm text-bone/70">
          <summary className="cursor-pointer">{t('Optional discount')}</summary>
          <div className="mt-3 grid gap-3">
            <FormField id="offerDiscount" label={t('Discount (%)')}>
              <input
                id="offerDiscount"
                type="number"
                min={1}
                max={99}
                className={fieldInputClass}
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
              />
            </FormField>
            {discount !== '' && !validDiscount ? (
              <p className="text-xs text-danger">
                {t('Enter a discount between 1% and 99%.')}
              </p>
            ) : null}
            <Button
              variant="secondary"
              disabled={!validDiscount || !canApply}
              onClick={() => onApply(discountValue)}
            >
              {t('Apply discount to selected plans')}
            </Button>
          </div>
        </details>
      ) : null}
    </div>
  );
};
