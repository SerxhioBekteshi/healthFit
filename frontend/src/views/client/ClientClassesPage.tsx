import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { WeeklySchedule } from '@/components/classes/WeeklySchedule';
import { Alert } from '@/components/ui/Alert';
import { PageHeader } from '@/components/ui/PageHeader';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { useClasses } from '@/hooks/classes';
import { useGymLocations } from '@/hooks/gym-locations';
import { t } from '@/i18n';

export const ClientClassesPage: React.FC = () => {
  const { classes, isLoading, error } = useClasses();
  const { activeLocations, isLoading: locationsLoading, error: locationsError } = useGymLocations();
  const [searchParams, setSearchParams] = useSearchParams();
  const locationId = activeLocations.find((item) => item.id === searchParams.get('locationId'))?.id
    ?? activeLocations[0]?.id;
  const visibleClasses = classes.filter((item) => item.locationId === locationId);
  const loading = isLoading || locationsLoading;

  return (
    <>
      <PageHeader
        eyebrow={t('Member area')}
        title={t('Class')}
        accent={t('timetable')}
        description={t(
          'Classes your gym offers every week, with the time and instructor.'
        )}
      />

      {error ? <Alert>{error.message}</Alert> : null}
      {locationsError ? <Alert>{locationsError.message}</Alert> : null}
      {activeLocations.length > 1 && !locationsError ? (
        <div className="mb-5">
          <Select
            variant="filter"
            label={t('Gym location')}
            value={locationId ?? ''}
            options={activeLocations.map((item) => ({ value: item.id, label: item.name }))}
            onChange={(value) => setSearchParams({ locationId: value })}
          />
        </div>
      ) : null}
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-32" />
          ))}
        </div>
      ) : null}

      {!loading && !error && !locationsError && visibleClasses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 px-6 py-16 text-center text-sm text-bone/55">
          {t('No classes at this location.')}
        </div>
      ) : null}

      {!loading && !error && !locationsError && visibleClasses.length > 0
        ? <WeeklySchedule classes={visibleClasses} />
        : null}
    </>
  );
};
