import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import { weekdayName } from '@/utils/weekdays';
import type { LocationOpeningHours } from '@gym/shared/types';

interface OpeningHoursCardProps {
  hours: LocationOpeningHours;
  timezone: string;
  locationName: string;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: { overflow: 'hidden' },
    heading: { paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.md },
    spotlight: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.accentSoft,
      gap: theme.spacing.md,
    },
    spotlightText: { gap: theme.spacing.xs },
    rows: { paddingHorizontal: theme.spacing.lg, paddingVertical: theme.spacing.xs },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    timezone: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
  });

export const OpeningHoursCard: React.FC<OpeningHoursCardProps> = ({
  hours,
  timezone,
  locationName,
}) => {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const today = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(
    new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: timezone,
    }).format(new Date())
  ) + 1;
  const todayHours = hours.days.find((day) => day.weekday === today);

  return (
    <Card padded={false} style={styles.card}>
      <Text variant="bodyStrong" style={styles.heading}>
        {t('Opening hours for {{name}}', { name: locationName })}
      </Text>
      {todayHours ? (
        <View style={styles.spotlight}>
          <View style={styles.spotlightText}>
            <Text variant="caption" tone="accent">
              {t('Today')} · {weekdayName(todayHours.weekday, 'long')}
            </Text>
            <Text variant="heading">
              {todayHours.opensAt === null
                ? t('Closed')
                : `${todayHours.opensAt}–${todayHours.closesAt}`}
            </Text>
          </View>
          <Icon name="time-outline" size={30} color="accent" />
        </View>
      ) : null}
      <View style={styles.rows}>
        {hours.days
          .filter((day) => day.weekday !== today)
          .map((day) => (
            <View key={day.weekday} style={styles.row}>
              <Text variant="body" tone="muted">
                {weekdayName(day.weekday, 'long')}
              </Text>
              <Text variant="bodyStrong">
                {day.opensAt === null
                  ? t('Closed')
                  : `${day.opensAt}–${day.closesAt}`}
              </Text>
            </View>
          ))}
      </View>
      <Text variant="caption" tone="subtle" style={styles.timezone}>
        {t('Times are shown in {{timezone}}.', {
          timezone,
        })}
      </Text>
    </Card>
  );
};
