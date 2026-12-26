import React from 'react';
import type { FieldErrors } from 'react-hook-form';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { Button } from '@/components/ui/Button';
import { t } from '@/i18n';
import type { PriceOfferFormValues } from '@gym/shared/validation/price-offers';

interface OfferInclusionsFieldsProps {
  inclusions: string[];
  errors: FieldErrors<PriceOfferFormValues>['inclusions'];
  onChange: (inclusions: string[]) => void;
}

export const OfferInclusionsFields: React.FC<OfferInclusionsFieldsProps> = ({
  inclusions,
  errors,
  onChange,
}) => (
  <fieldset className="grid gap-3">
    <legend className="text-sm font-medium text-bone/70">
      {t('Included in this offer')}
    </legend>
    {inclusions.map((inclusion, index) => (
      <FormField
        key={index}
        id={`offer-inclusion-${index}`}
        label={t('Included perk {{number}}', { number: index + 1 })}
        error={errors?.[index]?.message}
      >
        <div className="flex gap-2">
          <input
            id={`offer-inclusion-${index}`}
            className={fieldInputClass}
            maxLength={120}
            placeholder={t('e.g. Unlimited drinks')}
            value={inclusion}
            onChange={(event) => {
              const next = [...inclusions];
              next[index] = event.target.value;
              onChange(next);
            }}
          />
          <Button
            size="sm"
            variant="ghost"
            icon="trash"
            aria-label={t('Remove included perk')}
            onClick={() =>
              onChange(inclusions.filter((_, current) => current !== index))
            }
          />
        </div>
      </FormField>
    ))}
    {errors?.message ? (
      <p className="text-xs text-danger">{t(errors.message)}</p>
    ) : null}
    {inclusions.length < 12 ? (
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => onChange([...inclusions, ''])}
      >
        {t('Add included perk')}
      </Button>
    ) : null}
  </fieldset>
);
