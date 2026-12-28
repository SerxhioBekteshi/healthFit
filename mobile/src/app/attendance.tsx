import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { VisitDateFilter } from '@/components/attendance/VisitDateFilter';
import { VisitRow } from '@/components/attendance/VisitRow';
import { LocationFilter } from '@/components/gym-locations/LocationFilter';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { InfiniteList } from '@/components/ui/InfiniteList';
import { LoadingView } from '@/components/ui/LoadingView';
import { useAttendanceHistory, useAttendanceHistoryLocations } from '@/hooks/attendance';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    filters: { alignItems: 'center', gap: theme.spacing.sm },
  });

export default function AttendanceScreen(): React.ReactElement {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const [from, setFrom] = useState<string | undefined>();
  const [to, setTo] = useState<string | undefined>();
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const locations = useAttendanceHistoryLocations();
  const selectedLocation = locations.data?.find((item) => item.id === selectedLocationId) ?? null;
  const locationId = selectedLocation?.id;
  const history = useAttendanceHistory({ from, to, locationId });
  const filtered = Boolean(from || to || locationId);

  return (
    <InfiniteList
      data={history.data}
      query={history}
      keyExtractor={(record) => record.id}
      renderItem={(record) => <VisitRow record={record} />}
      header={
        <View style={styles.filters}>
          <VisitDateFilter from={from} to={to} onChange={(nextFrom, nextTo) => {
            setFrom(nextFrom);
            setTo(nextTo);
          }} />
          {locations.isPending ? <LoadingView /> : null}
          {locations.error ? (
            <>
              <Banner tone="danger" message={locations.error.message} />
              <Button size="sm" label={t('Try again')} onPress={() => void locations.refetch()} />
            </>
          ) : null}
          {locations.data && locations.data.length > 0 ? (
            <LocationFilter
              locations={locations.data}
              selected={selectedLocation}
              allOption
              onChange={(value) => setSelectedLocationId(value || null)}
            />
          ) : null}
        </View>
      }
      emptyTitle={filtered ? t('No visits match these filters.') : t('No visits yet')}
      emptyMessage={filtered ? undefined : t(
        'Your check-ins will show up here after your first workout.'
      )}
    />
  );
}
