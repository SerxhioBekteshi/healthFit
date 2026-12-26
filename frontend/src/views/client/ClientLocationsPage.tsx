import React, { Suspense, lazy } from 'react';
import { GymPhotoGallery } from '@/components/price-lists/GymPhotoGallery';
import { Alert } from '@/components/ui/Alert';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { useGymLocations } from '@/hooks/gym-locations';
import { useOpeningHours } from '@/hooks/opening-hours';
import { usePriceList } from '@/hooks/price-lists';
import { t } from '@/i18n';
import { weekdayLabels } from '@/utils/constants/weekdays';
import { locationMapLink } from '@/utils/maps';

const LocationMap = lazy(() =>
  import('@/components/gym-locations/LocationMap').then((module) => ({
    default: module.LocationMap,
  }))
);

export const ClientLocationsPage: React.FC = () => {
  const { locations, isLoading, error } = useGymLocations();
  const hours = useOpeningHours();
  const {
    gymName,
    notes,
    photos,
    isLoading: detailsLoading,
    error: detailsError,
  } = usePriceList();

  return (
    <div className="space-y-8">
      {detailsError ? <Alert>{detailsError.message}</Alert> : null}
      {detailsLoading ? <Skeleton className="h-36" /> : null}
      {gymName ? (
        <header className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-panel via-graphite to-signal/10 px-6 py-8 sm:px-10">
          <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-signal/15 text-signal">
            <Icon name="building" className="h-6 w-6" />
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-bone sm:text-4xl">
            {gymName}
          </h1>
          {notes[0] ? (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-bone/65">
              {notes[0]}
            </p>
          ) : null}
        </header>
      ) : null}

      {!detailsLoading && !detailsError ? (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-bone">
            {t('Photos')}
          </h2>
          <GymPhotoGallery photos={photos} />
        </section>
      ) : null}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-bone">
          {t('Opening hours')}
        </h2>
        {hours.error ? <Alert>{hours.error.message}</Alert> : null}
        {hours.isLoading ? <Skeleton className="h-56" /> : null}
        {hours.data ? (
          <Card className="grid gap-x-8 sm:grid-cols-2">
            {hours.data.days.map((day) => (
              <div
                key={day.weekday}
                className="flex items-center justify-between gap-4 border-b border-white/10 px-2 py-3 last:border-0"
              >
                <span className="text-sm font-medium text-bone">
                  {weekdayLabels[day.weekday]}
                </span>
                <span
                  className={`text-sm ${
                    day.opensAt === null ? 'text-bone/40' : 'text-signal'
                  }`}
                >
                  {day.opensAt === null
                    ? t('Closed')
                    : `${day.opensAt}–${day.closesAt}`}
                </span>
              </div>
            ))}
            <p className="col-span-full px-2 pt-3 text-xs text-bone/45">
              {t('Times are shown in {{timezone}}.', {
                timezone: hours.data.timezone,
              })}
            </p>
          </Card>
        ) : null}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-bone">
          {t('Locations')}
        </h2>
        {error ? <Alert>{error.message}</Alert> : null}
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
            {[0, 1].map((item) => (
              <Skeleton key={item} className="h-64" />
            ))}
          </div>
        ) : null}
        {!isLoading && !error && locations.length === 0 ? (
          <Card className="py-12 text-center text-sm text-bone/55">
            {t('No gyms are open right now.')}
          </Card>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2">
          {locations.map((location) => {
            const link = locationMapLink(location);
            return (
              <Card key={location.id} flush className="overflow-hidden">
                {location.latitude !== null &&
                location.longitude !== null ? (
                  <Suspense fallback={<Skeleton className="h-52" />}>
                    <LocationMap
                      latitude={location.latitude}
                      longitude={location.longitude}
                      className="h-52 rounded-none border-0"
                    />
                  </Suspense>
                ) : (
                  <div className="grid h-52 place-items-center bg-signal/[0.06] px-6 text-center">
                    <div className="space-y-2">
                      <Icon name="pin" className="mx-auto h-7 w-7 text-signal/60" />
                      <p className="text-sm text-bone/55">
                        {t('Map preview needs a location pin.')}
                      </p>
                    </div>
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-base font-semibold text-bone">
                    {location.name}
                  </h3>
                  <p className="mt-1 text-sm text-bone/60">
                    {location.address}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    {link ? (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-signal hover:underline"
                      >
                        {t('Open in Google Maps')}
                      </a>
                    ) : null}
                    {location.phone ? (
                      <a
                        href={`tel:${location.phone.replace(/\s+/g, '')}`}
                        className="text-bone/70 hover:text-bone"
                      >
                        {location.phone}
                      </a>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
