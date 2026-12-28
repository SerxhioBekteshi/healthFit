import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Drawer } from '@/components/ui/Drawer';
import { Select } from '@/components/ui/Select';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { t } from '@/i18n';
import type { GymLocation, StaffMember } from '@gym/shared/types';
import {
  staffMemberFormSchema,
  type StaffMemberFormValues,
} from '@gym/shared/validation/staff-members';

interface StaffMemberFormDrawerProps {
  isOpen: boolean;
  staffMember: StaffMember | null;
  locations: GymLocation[];
  defaultLocationId: string;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: StaffMemberFormValues) => Promise<void>;
  onClose: () => void;
}

const emptyValues: StaffMemberFormValues = { locationId: '', fullName: '', specialty: '' };

export const StaffMemberFormDrawer: React.FC<StaffMemberFormDrawerProps> = ({
  isOpen,
  staffMember,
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
    formState: { errors },
  } = useForm<StaffMemberFormValues>({
    resolver: zodResolver(staffMemberFormSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        staffMember
          ? {
              fullName: staffMember.fullName,
              locationId: staffMember.locationId,
              specialty: staffMember.specialty,
            }
          : { ...emptyValues, locationId: defaultLocationId }
      );
    }
  }, [staffMember, defaultLocationId, isOpen, reset]);

  return (
    <Drawer
      isOpen={isOpen}
      title={staffMember ? t('Edit Staff Member') : t('Add Staff Member')}
      description={t('Trainers and instructors you can assign to classes.')}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={
        staffMember ? t('Update staff member') : t('Add staff member')
      }
      isPending={isPending}
      serverError={serverError}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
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
                  ...locations.filter((location) => location.isActive || location.id === staffMember?.locationId)
                    .map((location) => ({ value: location.id, label: location.name })),
                ]}
                onChange={field.onChange}
              />
            </FormField>
          )}
        />
        <FormField
          id="fullName"
          label={t('Name')}
          error={errors.fullName?.message}
        >
          <input
            id="fullName"
            className={fieldInputClass}
            {...register('fullName')}
          />
        </FormField>

        <FormField
          id="specialty"
          label={t('Specialty')}
          error={errors.specialty?.message}
        >
          <input
            id="specialty"
            className={fieldInputClass}
            placeholder={t('Abs & core, Aerobics, Personal training...')}
            {...register('specialty')}
          />
        </FormField>
      </form>
    </Drawer>
  );
};
