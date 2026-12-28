import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Drawer } from '@/components/ui/Drawer';
import { Select } from '@/components/ui/Select';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { t } from '@/i18n';
import {
  WEEKDAYS,
  weekdayLabels,
  weekdayShortLabels,
} from '@/utils/constants/weekdays';
import type { GymClass, GymLocation, StaffMember } from '@gym/shared/types';
import {
  classFormSchema,
  type ClassFormValues,
} from '@gym/shared/validation/classes';

interface ClassFormDrawerProps {
  isOpen: boolean;
  gymClass: GymClass | null;
  // Only staff that can be assigned right now.
  staffMembers: StaffMember[];
  locations: GymLocation[];
  defaultLocationId: string;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: ClassFormValues) => Promise<void>;
  onClose: () => void;
}

const emptyValues: ClassFormValues = {
  name: '',
  locationId: '',
  description: '',
  weekdays: [],
  startTime: '18:00',
  endTime: '19:00',
  staffMemberId: '',
};

export const ClassFormDrawer: React.FC<ClassFormDrawerProps> = ({
  isOpen,
  gymClass,
  staffMembers,
  locations,
  defaultLocationId,
  isPending,
  serverError,
  onSubmit,
  onClose,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ClassFormValues>({
    resolver: zodResolver(classFormSchema),
    defaultValues: emptyValues,
  });
  const selectedLocationId = watch('locationId');

  useEffect(() => {
    if (isOpen) {
      reset(
        gymClass
          ? {
              name: gymClass.name,
              locationId: gymClass.locationId,
              description: gymClass.description,
              weekdays: gymClass.weekdays,
              startTime: gymClass.startTime,
              endTime: gymClass.endTime,
              staffMemberId: gymClass.staffMemberId ?? '',
            }
          : { ...emptyValues, locationId: defaultLocationId }
      );
    }
  }, [gymClass, defaultLocationId, isOpen, reset]);

  return (
    <Drawer
      isOpen={isOpen}
      title={gymClass ? t('Edit Class') : t('Add Class')}
      description={t('A class repeats every week on the days you choose.')}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={gymClass ? t('Update class') : t('Add class')}
      isPending={isPending}
      serverError={serverError}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <p className="text-sm text-bone/55">
          {t('Class must fit within its location’s opening hours on every selected day.')}
        </p>
        <Controller
          control={control}
          name="locationId"
          render={({ field }) => (
            <FormField id="locationId" label={t('Gym location')} error={errors.locationId?.message}>
              <Select
                id="locationId"
                label={t('Gym location')}
                hideLabel
                value={field.value}
                options={[
                  { value: '', label: t('Choose a gym location') },
                  ...locations.filter((location) => location.isActive || location.id === gymClass?.locationId)
                    .map((location) => ({ value: location.id, label: location.name })),
                ]}
                onChange={(value) => {
                  field.onChange(value);
                  setValue('staffMemberId', '');
                }}
              />
            </FormField>
          )}
        />
        <FormField id="name" label={t('Class')} error={errors.name?.message}>
          <input
            id="name"
            className={fieldInputClass}
            placeholder={t('Abs, Aerobics, Zumba...')}
            {...register('name')}
          />
        </FormField>

        <FormField
          id="description"
          label={t('Description')}
          error={errors.description?.message}
        >
          <textarea
            id="description"
            rows={3}
            maxLength={500}
            className={fieldInputClass}
            placeholder={t('What members can expect from this class.')}
            {...register('description')}
          />
        </FormField>

        <Controller
          control={control}
          name="weekdays"
          render={({ field }) => (
            <FormField
              id="weekdays"
              label={t('Days')}
              error={errors.weekdays?.message}
            >
              <div id="weekdays" className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const selected = field.value.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={selected}
                      aria-label={weekdayLabels[day]}
                      onClick={() =>
                        field.onChange(
                          selected
                            ? field.value.filter((value) => value !== day)
                            : [...field.value, day]
                        )
                      }
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-signal bg-signal text-ink'
                          : 'border-white/15 text-bone/70 hover:bg-white/10'
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      {weekdayShortLabels[day]}
                    </button>
                  );
                })}
              </div>
            </FormField>
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="startTime"
            label={t('Starts')}
            error={errors.startTime?.message}
          >
            <input
              id="startTime"
              type="time"
              className={fieldInputClass}
              {...register('startTime')}
            />
          </FormField>
          <FormField
            id="endTime"
            label={t('Ends')}
            error={errors.endTime?.message}
          >
            <input
              id="endTime"
              type="time"
              className={fieldInputClass}
              {...register('endTime')}
            />
          </FormField>
        </div>

        <Controller
          control={control}
          name="staffMemberId"
          render={({ field }) => (
            <FormField id="staffMemberId" label={t('Instructor')} error={errors.staffMemberId?.message}>
              <Select
                id="staffMemberId"
                label={t('Instructor')}
                hideLabel
                value={field.value}
                options={[
                  { value: '', label: t('No instructor yet') },
                  ...staffMembers.filter((member) => member.locationId === selectedLocationId)
                    .map((member) => ({
                      value: member.id,
                      label: `${member.fullName}${member.specialty ? ` — ${member.specialty}` : ''}`,
                    })),
                ]}
                onChange={field.onChange}
              />
            </FormField>
          )}
        />
      </form>
    </Drawer>
  );
};
