import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type Resolver } from 'react-hook-form';
import { Drawer } from '@/components/ui/Drawer';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { t } from '@/i18n';
import type {
  CurrencyCode,
  Gym,
  GymSubscription,
  PlatformPlan,
} from '@gym/shared/types';
import { subscriptionCycleLabels } from '@/utils/constants/labels';
import { formatMoney } from '@/utils/format';
import { optionalNumber } from '@/utils/limits';
import {
  createGymSubscriptionSchema,
  termsFromPlan,
  updateGymSubscriptionSchema,
  type CreateGymSubscriptionValues,
} from '@gym/shared/validation/gym-subscriptions';

interface GymSubscriptionFormDrawerProps {
  isOpen: boolean;
  subscription: GymSubscription | null;
  // Gyms without a subscription yet; one subscription per gym.
  availableGyms: Gym[];
  plans: PlatformPlan[];
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: CreateGymSubscriptionValues) => Promise<void>;
  onClose: () => void;
}

const today = (): string => new Date().toISOString().slice(0, 10);

const customValues = (gymId: string): CreateGymSubscriptionValues => ({
  gymId,
  planId: null,
  planName: 'Pro Monthly',
  cycle: 'monthly',
  price: 99,
  setupFee: 0,
  maxLocations: null,
  customDomainPrice: null,
  startDate: today(),
});

export const GymSubscriptionFormDrawer: React.FC<
  GymSubscriptionFormDrawerProps
> = ({
  isOpen,
  subscription,
  availableGyms,
  plans,
  isPending,
  serverError,
  onSubmit,
  onClose,
}) => {
  const isEditing = subscription !== null;
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CreateGymSubscriptionValues>({
    // The edit form omits gym and start date, so its resolver is widened to the create shape.
    resolver: zodResolver(
      isEditing ? updateGymSubscriptionSchema : createGymSubscriptionSchema
    ) as unknown as Resolver<CreateGymSubscriptionValues>,
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        subscription
          ? {
              gymId: subscription.gymId,
              planId: subscription.planId,
              planName: subscription.planName,
              cycle: subscription.cycle,
              price: subscription.price,
              setupFee: subscription.setupFee,
              maxLocations: subscription.maxLocations,
              customDomainPrice: subscription.customDomainPrice,
              startDate: subscription.startDate,
            }
          : customValues(availableGyms[0]?.id ?? '')
      );
    }
  }, [subscription, availableGyms, isOpen, reset]);

  // Prices are in the currency of the gym being billed, and so are the plans it can take.
  const selectedGymId = watch('gymId');
  const currency: CurrencyCode | null = isEditing
    ? subscription.currency
    : (availableGyms.find((gym) => gym.id === selectedGymId)?.currency ?? null);
  const planId = watch('planId');
  const cycle = watch('cycle');
  const customDomainPrice = watch('customDomainPrice');
  const hasAddon =
    customDomainPrice !== null && customDomainPrice !== undefined;
  const choosable = plans.filter(
    (plan) =>
      plan.currency === currency && (plan.isActive || plan.id === planId)
  );
  const chosenPlan = plans.find((plan) => plan.id === planId) ?? null;
  const setupFeePaid = subscription?.setupFeePaid ?? false;

  // A tier fills the form with its terms; every box stays editable for a custom deal.
  const applyPlan = (
    plan: PlatformPlan,
    nextCycle: CreateGymSubscriptionValues['cycle'],
    withAddon: boolean
  ): void => {
    const terms = termsFromPlan(plan, nextCycle, withAddon);
    reset({
      ...getValues(),
      ...terms,
      setupFee: setupFeePaid ? getValues('setupFee') : terms.setupFee,
    });
  };

  const nextPayment =
    (Number(watch('price')) || 0) +
    (hasAddon ? Number(customDomainPrice) || 0 : 0) +
    (setupFeePaid ? 0 : Number(watch('setupFee')) || 0);

  return (
    <Drawer
      isOpen={isOpen}
      title={isEditing ? t('Edit Subscription') : t('Create Subscription')}
      description={t('Plan changes apply to the next payment.')}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={
        isEditing ? t('Update subscription') : t('Create subscription')
      }
      isPending={isPending}
      serverError={serverError}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        {isEditing ? (
          <p className="text-sm text-bone/70">
            {t('Gym:')}{' '}
            <span className="font-semibold text-bone">
              {subscription.gymName}
            </span>
          </p>
        ) : (
          <FormField id="gymId" label={t('Gym')} error={errors.gymId?.message}>
            <select
              id="gymId"
              className={fieldInputClass}
              {...register('gymId', {
                // Another gym may bill in another currency, so the tier starts over.
                onChange: () => setValue('planId', null),
              })}
            >
              <option value="">{t('Select a gym...')}</option>
              {availableGyms.map((gym) => (
                <option key={gym.id} value={gym.id}>
                  {gym.name}
                </option>
              ))}
            </select>
          </FormField>
        )}

        <FormField
          id="planId"
          label={t('Platform plan')}
          hint={t(
            'Pick a plan to fill in its prices and limits, or set a custom deal.'
          )}
        >
          <select
            id="planId"
            className={fieldInputClass}
            value={planId ?? ''}
            onChange={(event) => {
              const plan = plans.find((item) => item.id === event.target.value);
              if (plan) {
                applyPlan(plan, cycle, hasAddon);
              } else {
                setValue('planId', null);
              }
            }}
          >
            <option value="">{t('Custom deal')}</option>
            {choosable.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
                {plan.isActive ? '' : ` (${t('Paused')})`}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id="planName"
          label={t('Plan Name')}
          error={errors.planName?.message}
        >
          <input
            id="planName"
            className={fieldInputClass}
            {...register('planName')}
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="cycle"
            label={t('Cycle')}
            error={errors.cycle?.message}
          >
            <select
              id="cycle"
              className={fieldInputClass}
              {...register('cycle', {
                onChange: (event: React.ChangeEvent<HTMLSelectElement>) => {
                  if (chosenPlan) {
                    applyPlan(
                      chosenPlan,
                      event.target
                        .value as CreateGymSubscriptionValues['cycle'],
                      hasAddon
                    );
                  }
                },
              })}
            >
              {Object.entries(subscriptionCycleLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
          <FormField
            id="price"
            label={
              currency ? t('Price ({{currency}})', { currency }) : t('Price')
            }
            error={errors.price?.message}
          >
            <input
              id="price"
              type="number"
              min={0}
              step="0.01"
              className={fieldInputClass}
              {...register('price', { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <FormField
          id="setupFee"
          label={t('Setup fee')}
          hint={
            setupFeePaid
              ? t('The setup fee was already paid.')
              : t('One time, charged with the first payment.')
          }
          error={errors.setupFee?.message}
        >
          <input
            id="setupFee"
            type="number"
            min={0}
            step="0.01"
            readOnly={setupFeePaid}
            className={fieldInputClass}
            {...register('setupFee', { valueAsNumber: true })}
          />
        </FormField>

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

        <label className="flex items-center gap-2 text-sm text-bone/80">
          <input
            type="checkbox"
            checked={hasAddon}
            onChange={(event) =>
              setValue(
                'customDomainPrice',
                event.target.checked
                  ? chosenPlan
                    ? (termsFromPlan(chosenPlan, cycle, true)
                        .customDomainPrice ?? 0)
                    : 0
                  : null
              )
            }
          />
          {t('Custom domain add-on (the gym uses its own domain)')}
        </label>
        {hasAddon ? (
          <FormField
            id="customDomainPrice"
            label={t('Add-on price per billing period')}
            error={errors.customDomainPrice?.message}
          >
            <input
              id="customDomainPrice"
              type="number"
              min={0}
              step="0.01"
              className={fieldInputClass}
              {...register('customDomainPrice', { valueAsNumber: true })}
            />
          </FormField>
        ) : null}

        {isEditing ? null : (
          <FormField
            id="startDate"
            label={t('Start Date')}
            hint={t(
              'The first payment is due on this date. A gym still unpaid after the grace period is closed.'
            )}
            error={errors.startDate?.message}
          >
            <input
              id="startDate"
              type="date"
              className={fieldInputClass}
              {...register('startDate')}
            />
          </FormField>
        )}

        {currency ? (
          <p className="text-sm text-bone/70">
            {t('Next payment: {{amount}}', {
              amount: formatMoney(nextPayment, currency),
            })}
          </p>
        ) : null}
      </form>
    </Drawer>
  );
};
