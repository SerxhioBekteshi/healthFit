import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';
import { Select } from '@/components/ui/Select';
import { t } from '@/i18n';
import type { Client, GymLocation, MemberCard } from '@gym/shared/types';
import {
  issueCardSchema,
  type IssueCardValues,
} from '@gym/shared/validation/member-cards';

interface MemberCardFormDrawerProps {
  isOpen: boolean;
  clients: Client[];
  cards: MemberCard[];
  locations: GymLocation[];
  defaultLocationId: string;
  // Member picked when the drawer opens, e.g. from a row action.
  clientId?: string;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: IssueCardValues) => Promise<void>;
  onClose: () => void;
}

export const MemberCardFormDrawer: React.FC<MemberCardFormDrawerProps> = ({
  isOpen,
  clients,
  cards,
  locations,
  defaultLocationId,
  clientId,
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
    setValue,
    watch,
    formState: { errors },
  } = useForm<IssueCardValues>({ resolver: zodResolver(issueCardSchema) });

  useEffect(() => {
    if (isOpen) reset({ clientId: clientId ?? '', locationId: defaultLocationId, number: '' });
  }, [isOpen, clientId, defaultLocationId, reset]);

  const activeClients = clients
    .filter((client) => client.isActive)
    .sort((a, b) => a.fullName.localeCompare(b.fullName));
  const current = cards.find(
    (card) => card.isActive && card.clientId === watch('clientId')
  );

  return (
    <Drawer
      isOpen={isOpen}
      title={t('Issue Card')}
      description={t(
        'Tap the card on the reader or type its number. The member can check in and out with it.'
      )}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={t('Issue card')}
      isPending={isPending}
      serverError={serverError}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <FormField id="cardLocation" label={t('Gym location')} error={errors.locationId?.message}>
          <Controller control={control} name="locationId" render={({ field }) => (
            <Select id="cardLocation" label={t('Gym location')} hideLabel value={field.value ?? ''}
              options={[{ value: '', label: t('Choose a gym location') },
                ...locations.map((location) => ({ value: location.id, label: location.name }))]}
              onChange={field.onChange} />
          )} />
        </FormField>
        <FormField
          id="cardClient"
          label={t('Member')}
          error={errors.clientId?.message}
        >
          <Controller control={control} name="clientId" render={({ field }) => (
            <Select id="cardClient" label={t('Member')} hideLabel value={field.value ?? ''}
              options={[{ value: '', label: t('Select a member...') },
                ...activeClients.map((client) => ({ value: client.id, label: client.fullName }))]}
              onChange={field.onChange} />
          )} />
        </FormField>

        <FormField
          id="cardNumber"
          label={t('Card number')}
          error={errors.number?.message}
          hint={
            current
              ? t('This replaces the member card {{number}}.', {
                  number: current.number,
                })
              : undefined
          }
        >
          <div className="flex gap-2">
            <input
              id="cardNumber"
              autoFocus
              autoComplete="off"
              className={`${fieldInputClass} flex-1 font-mono uppercase`}
              {...register('number')}
            />
            {import.meta.env.DEV ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                title={t(
                  'Dev only: fill a test number, as a reader would type it'
                )}
                onClick={() =>
                  setValue(
                    'number',
                    `TEST-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
                    { shouldValidate: true }
                  )
                }
              >
                {t('Simulate tap')}
              </Button>
            ) : null}
          </div>
        </FormField>
      </form>
    </Drawer>
  );
};
