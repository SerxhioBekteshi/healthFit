import React, { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { LocationCard } from '@/components/locations/LocationCard';
import { OpeningHoursCard } from '@/components/opening-hours/OpeningHoursCard';
import { PriceListDetails } from '@/components/price-lists/PriceListDetails';
import { QueryBoundary } from '@/components/ui/QueryBoundary';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { LoadingView } from '@/components/ui/LoadingView';
import { useGymLocations } from '@/hooks/gym-locations';
import { useOpeningHours } from '@/hooks/opening-hours';
import { usePriceList } from '@/hooks/price-lists';
import { useRefresh } from '@/hooks/refresh';
import { useTranslation } from '@/i18n';

export default function LocationsScreen(): React.ReactElement {
  const { t } = useTranslation();
  const locations = useGymLocations();
  const details = usePriceList();
  const hours = useOpeningHours();
  const { refetch: refetchLocations } = locations;
  const { refetch: refetchDetails } = details;
  const { refetch: refetchHours } = hours;
  useFocusEffect(
    useCallback(() => {
      void refetchLocations();
      void refetchDetails();
      void refetchHours();
    }, [refetchLocations, refetchDetails, refetchHours])
  );
  const { refreshing, onRefresh } = useRefresh(
    locations.refetch,
    refetchDetails,
    refetchHours
  );

  return (
    <Screen
      edges={['bottom']}
      refreshing={refreshing}
      onRefresh={() => void onRefresh()}
    >
      <QueryBoundary query={details}>
        {(priceList) => <PriceListDetails details={priceList} />}
      </QueryBoundary>
      <SectionHeader title={t('Locations')} />
      {hours.isPending ? <LoadingView /> : null}
      {hours.error && !hours.data ? (
        <ErrorState
          message={hours.error.message}
          onRetry={() => void hours.refetch()}
        />
      ) : null}
      <QueryBoundary query={locations}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState
              icon="location-outline"
              title={t('No locations yet')}
              message={t('Your gym has not added its addresses.')}
            />
          ) : (
            <>
              {list.map((location) => {
                const schedule = hours.data?.locations.find(
                  (item) => item.locationId === location.id
                );
                return (
                  <React.Fragment key={location.id}>
                    <LocationCard location={location} />
                    {schedule && hours.data ? (
                      <OpeningHoursCard
                        hours={schedule}
                        timezone={hours.data.timezone}
                        locationName={location.name}
                      />
                    ) : null}
                    {hours.data && !schedule ? (
                      <ErrorState
                        message={t('Opening hours unavailable for this location.')}
                        onRetry={() => void hours.refetch()}
                      />
                    ) : null}
                  </React.Fragment>
                );
              })}
            </>
          )
        }
      </QueryBoundary>
    </Screen>
  );
}
