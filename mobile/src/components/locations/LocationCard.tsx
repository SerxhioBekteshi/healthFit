import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import { mapUrl } from '@/utils/maps';
import type { GymLocation } from '@gym/shared/types';

interface LocationCardProps {
  location: GymLocation;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: { overflow: 'hidden' },
    map: { width: '100%', height: 210 },
    mapMissing: {
      height: 150,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.accentSoft,
    },
    content: { padding: theme.spacing.lg, gap: theme.spacing.xs },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
    },
  });

export const LocationCard: React.FC<LocationCardProps> = ({ location }) => {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const directions = mapUrl(location);
  return (
    <Card padded={false} style={styles.card}>
      {location.latitude !== null && location.longitude !== null ? (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.012,
            longitudeDelta: 0.012,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
        >
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title={location.name}
          />
        </MapView>
      ) : (
        <View style={styles.mapMissing}>
          <Icon name="location-outline" size={30} color="accent" />
          <Text variant="caption" tone="muted" align="center">
            {t('Map preview needs a location pin.')}
          </Text>
        </View>
      )}
      <View style={styles.content}>
        <Text variant="heading">{location.name}</Text>
        <Text variant="body" tone="muted">
          {location.address}
        </Text>
        <View style={styles.actions}>
          {directions ? (
            <Button
              label={t('Directions')}
              icon="navigate-outline"
              size="sm"
              variant="secondary"
              onPress={() => void Linking.openURL(directions)}
            />
          ) : null}
          {location.phone ? (
            <Button
              label={t('Call')}
              icon="call-outline"
              size="sm"
              variant="secondary"
              onPress={() =>
                void Linking.openURL(`tel:${location.phone.replace(/\s/g, '')}`)
              }
            />
          ) : null}
        </View>
      </View>
    </Card>
  );
};
