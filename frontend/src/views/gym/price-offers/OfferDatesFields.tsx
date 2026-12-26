import React from 'react';
import type { UseFormRegister } from 'react-hook-form';
import type { z } from 'zod';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { t } from '@/i18n';
import { priceOfferFormSchema } from '@gym/shared/validation/price-offers';

interface OfferDatesFieldsProps {
  register: UseFormRegister<z.input<typeof priceOfferFormSchema>>;
  startError?: string;
  endError?: string;
}

export const OfferDatesFields: React.FC<OfferDatesFieldsProps> = ({
  register,
  startError,
  endError,
}) => (
  <div className="grid grid-cols-2 gap-3">
    <FormField id="offerStart" label={t('Valid from')} error={startError}>
      <input
        id="offerStart"
        type="date"
        className={fieldInputClass}
        {...register('startDate')}
      />
    </FormField>
    <FormField
      id="offerEnd"
      label={t('Valid until')}
      error={endError}
      hint={t('This day is included.')}
    >
      <input
        id="offerEnd"
        type="date"
        className={fieldInputClass}
        {...register('endDate')}
      />
    </FormField>
  </div>
);
