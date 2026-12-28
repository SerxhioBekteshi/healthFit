import React from 'react';
import {
  Controller,
  useWatch,
  type Control,
} from 'react-hook-form';
import { Select } from '@/components/ui/Select';
import { ImageField } from '@/components/common/ImageField';
import { ExerciseImage } from '@/components/workout-programs/ExerciseImage';
import { t } from '@/i18n';
import { EXERCISE_ICONS } from '@/utils/constants/exercise-icons';
import type { WorkoutProgramInput } from '@gym/shared/validation/workout-programs';

interface ExerciseMediaProps {
  control: Control<WorkoutProgramInput>;
  base: `days.${number}.exercises.${number}`;
}

// Picks the default movement figure and lets the gym replace it with its own photo.
export const ExerciseMedia: React.FC<ExerciseMediaProps> = ({
  control,
  base,
}) => {
  const icon = useWatch({ control, name: `${base}.icon` });

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <Controller control={control} name={`${base}.icon`} render={({ field }) => (
        <Select label={t('Movement')} value={field.value}
          options={EXERCISE_ICONS.map((item) => ({ value: item.key, label: item.label }))}
          onChange={field.onChange} />
      )} />
      <Controller
        control={control}
        name={`${base}.imageUrl`}
        render={({ field }) => (
          <ImageField
            label={t('photo')}
            value={field.value ?? ''}
            onChange={field.onChange}
            preview={
              <ExerciseImage
                icon={icon}
                imageUrl={field.value ?? ''}
                className="h-14 w-14"
              />
            }
          />
        )}
      />
    </div>
  );
};
