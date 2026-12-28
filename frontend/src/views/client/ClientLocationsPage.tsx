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
  const today = hours.data
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(
        new Intl.DateTimeFormat('en-US', {
          weekday: 'short',
          timeZone: hours.data.timezone,
        }).format(new Date())
      ) + 1
    : 0;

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
        <section aria-label={t('Photos')}>
          <GymPhotoGallery photos={photos} />
        </section>
      ) : null}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-bone">
          {t('Locations')}
        </h2>
        {hours.error ? <Alert>{hours.error.message}</Alert> : null}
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
            const schedule = hours.data?.locations.find(
              (item) => item.locationId === location.id
            );
            const todayHours = schedule?.days.find(
              (day) => day.weekday === today
            );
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
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="mb-3 text-sm font-semibold text-bone">
                      {t('Opening hours')}
                    </p>
                    {hours.isLoading ? <Skeleton className="h-14" /> : null}
                    {hours.data && !schedule ? (
                      <Alert>{t('Opening hours unavailable for this location.')}</Alert>
                    ) : null}
                    {hours.data && schedule && todayHours ? (
                      <>
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-signal/[0.07] px-3 py-3">
                          <span className="text-sm font-medium text-bone">
                            {t('Today')} · {weekdayLabels[today]}
                          </span>
                          <span className="text-sm font-semibold text-signal">
                            {todayHours.opensAt === null
                              ? t('Closed')
                              : `${todayHours.opensAt}–${todayHours.closesAt}`}
                          </span>
                        </div>
                        <details className="group mt-3 text-sm">
                          <summary className="cursor-pointer text-signal">
                            {t('View all days')}
                          </summary>
                          <div className="mt-3 divide-y divide-white/10">
                            {schedule.days
                              .filter((day) => day.weekday !== today)
                              .map((day) => (
                                <div
                                  key={day.weekday}
                                  className="flex justify-between gap-3 py-2 text-bone/70"
                                >
                                  <span>{weekdayLabels[day.weekday]}</span>
                                  <span>
                                    {day.opensAt === null
                                      ? t('Closed')
                                      : `${day.opensAt}–${day.closesAt}`}
                                  </span>
                                </div>
                              ))}
                            <p className="pt-3 text-xs text-bone/45">
                              {t('Times are shown in {{timezone}}.', {
                                timezone: hours.data.timezone,
                              })}
                            </p>
                          </div>
                        </details>
                      </>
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
