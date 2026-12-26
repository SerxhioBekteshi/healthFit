import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { assetUrl } from '@/api/client';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import type { PriceList, PriceListPhoto } from '@gym/shared/types';

interface PriceListDetailsProps {
  details: PriceList;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    identity: {
      padding: theme.spacing.xl,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.accent,
      backgroundColor: theme.colors.surface,
      gap: theme.spacing.sm,
    },
    gallery: { gap: theme.spacing.sm },
    photo: {
      width: '100%',
      height: 220,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surfaceMuted,
    },
    thumbnails: { gap: theme.spacing.sm },
    thumbnail: { width: 120, height: 86, borderRadius: theme.radius.md },
    unavailable: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.md,
    },
  });

export const PriceListDetails: React.FC<PriceListDetailsProps> = ({
  details,
}) => {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const [failed, setFailed] = useState<Set<string>>(new Set());

  const photoView = (
    photo: PriceListPhoto,
    index: number,
    thumbnail = false
  ): React.ReactElement => {
    const style = thumbnail ? styles.thumbnail : styles.photo;
    if (failed.has(photo.id)) {
      return (
        <Pressable
          key={photo.id}
          style={[style, styles.unavailable]}
          onPress={() =>
            setFailed((current) => {
              const next = new Set(current);
              next.delete(photo.id);
              return next;
            })
          }
        >
          <Text variant="caption" tone="muted" align="center">
            {t('Photo unavailable. Tap to retry.')}
          </Text>
        </Pressable>
      );
    }
    return (
      <Image
        key={photo.id}
        source={{ uri: assetUrl(photo.url) }}
        style={style}
        contentFit="cover"
        accessibilityLabel={t('Gym photo {{n}}', { n: index + 1 })}
        onError={() => setFailed((current) => new Set(current).add(photo.id))}
      />
    );
  };

  return (
    <>
      <View style={styles.identity}>
        <Text variant="title">{details.gymName}</Text>
        {details.notes[0] ? (
          <Text variant="body" tone="muted">
            {details.notes[0]}
          </Text>
        ) : null}
      </View>

      <SectionHeader title={t('Photos')} />
      {details.photos.length > 0 ? (
        <View style={styles.gallery}>
          {photoView(details.photos[0], 0)}
          {details.photos.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnails}
            >
              {details.photos
                .slice(1)
                .map((photo, index) => photoView(photo, index + 1, true))}
            </ScrollView>
          ) : null}
        </View>
      ) : (
        <Text variant="body" tone="muted">
          {t('No gym photos yet.')}
        </Text>
      )}
    </>
  );
};
