import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { Drawer } from '@/components/ui/Drawer';
import { Select } from '@/components/ui/Select';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { t } from '@/i18n';
import { currencyNames } from '@/utils/constants/countries';
import { optionalNumber } from '@/utils/limits';
import type { PlatformPlan } from '@gym/shared/types';
import {
  platformPlanSchema,
  type PlatformPlanValues,
} from '@gym/shared/validation/platform-plans';

interface PlatformPlanFormDrawerProps {
  isOpen: boolean;
  plan: PlatformPlan | null;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: PlatformPlanValues) => Promise<void>;
  onClose: () => void;
}

const emptyValues: PlatformPlanValues = {
  name: '',
  currency: 'EUR',
  monthlyPrice: 0,
  yearlyPrice: 0,
  setupFee: 0,
  customDomainMonthlyPrice: 0,
  maxLocations: null,
};

export const PlatformPlanFormDrawer: React.FC<PlatformPlanFormDrawerProps> = ({
  isOpen,
  plan,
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
    formState: { errors },
  } = useForm<PlatformPlanValues>({
    resolver: zodResolver(platformPlanSchema) as Resolver<PlatformPlanValues>,
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (isOpen) {
      reset(plan ?? emptyValues);
    }
  }, [plan, isOpen, reset]);

  const money = (
    id:
      'monthlyPrice' | 'yearlyPrice' | 'setupFee' | 'customDomainMonthlyPrice',
    label: string,
    hint?: string
  ) => (
    <FormField id={id} label={label} hint={hint} error={errors[id]?.message}>
      <input
        id={id}
        type="number"
        min={0}
        step="0.01"
        className={fieldInputClass}
        {...register(id, { valueAsNumber: true })}
      />
    </FormField>
  );

  return (
    <Drawer
      isOpen={isOpen}
      title={plan ? t('Edit Plan') : t('Create Plan')}
      description={t(
        'Changes apply to new subscriptions. Gyms already on this plan keep their terms.'
      )}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={plan ? t('Update plan') : t('Create plan')}
      isPending={isPending}
      serverError={serverError}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <FormField
          id="name"
          label={t('Plan Name')}
          error={errors.name?.message}
        >
          <input id="name" className={fieldInputClass} {...register('name')} />
        </FormField>

        <FormField
          id="currency"
          label={t('Currency')}
          hint={t('A plan only fits gyms that bill in this currency.')}
          error={errors.currency?.message}
        >
          <Controller control={control} name="currency" render={({ field }) => (
            <Select id="currency" label={t('Currency')} hideLabel value={field.value}
              options={(Object.keys(currencyNames) as PlatformPlanValues['currency'][])
                .map((value) => ({ value, label: currencyNames[value] }))}
              onChange={field.onChange} />
          )} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          {money('monthlyPrice', t('Monthly price'))}
          {money('yearlyPrice', t('Yearly price'))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {money(
            'setupFee',
            t('Setup fee'),
            t('One time, charged with the first payment.')
          )}
          {money(
            'customDomainMonthlyPrice',
            t('Custom domain add-on (per month)'),
            t('Charged on top when the gym uses its own domain.')
          )}
        </div>

        <FormField
          id="maxLocations"
          label={t('Location limit')}
          hint={t('Leave empty for no limit.')}
          error={errors.maxLocations?.message}
        >
          <input
            id="maxLocations"
            type="number"
            min={1}
            step={1}
            className={fieldInputClass}
            {...register('maxLocations', { setValueAs: optionalNumber })}
          />
        </FormField>
      </form>
    </Drawer>
  );
};
