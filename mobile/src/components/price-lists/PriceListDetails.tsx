import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { assetUrl } from '@/api/client';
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
    gallery: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surfaceMuted,
    },
    photo: {
      height: 240,
      backgroundColor: theme.colors.surfaceMuted,
    },
    indicators: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.sm,
      backgroundColor: theme.colors.surface,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.colors.textSubtle,
    },
    activeDot: { width: 18, backgroundColor: theme.colors.accent },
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
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(0);

  const photoView = (photo: PriceListPhoto, index: number): React.ReactElement => {
    const style = [styles.photo, { width }];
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

      {details.photos.length > 0 ? (
        <View
          style={styles.gallery}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        >
          {width > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) =>
                setActive(
                  Math.min(
                    details.photos.length - 1,
                    Math.round(event.nativeEvent.contentOffset.x / width)
                  )
                )
              }
            >
              {details.photos.map(photoView)}
            </ScrollView>
          ) : null}
          {details.photos.length > 1 ? (
            <View style={styles.indicators}>
              {details.photos.map((photo, index) => (
                <View
                  key={photo.id}
                  style={[styles.dot, index === active ? styles.activeDot : null]}
                />
              ))}
            </View>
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
