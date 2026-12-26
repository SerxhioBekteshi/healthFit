import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import { weekdayName } from '@/utils/weekdays';
import type { OpeningHours } from '@gym/shared/types';

interface OpeningHoursCardProps {
  hours: OpeningHours;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    rows: { gap: theme.spacing.xs },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.sm,
    },
    today: { backgroundColor: theme.colors.accentSoft },
    dayLabel: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
    timezone: { marginTop: theme.spacing.sm },
  });

export const OpeningHoursCard: React.FC<OpeningHoursCardProps> = ({
  hours,
}) => {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const today = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(
    new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: hours.timezone,
    }).format(new Date())
  ) + 1;

  return (
    <Card style={styles.rows}>
      {hours.days.map((day) => (
        <View
          key={day.weekday}
          style={[styles.row, day.weekday === today ? styles.today : null]}
        >
          <View style={styles.dayLabel}>
            <Text variant="bodyStrong">{weekdayName(day.weekday, 'long')}</Text>
            {day.weekday === today ? (
              <Text variant="caption" tone="muted">
                {t('Today')}
              </Text>
            ) : null}
          </View>
          <Text variant="body" tone="muted">
            {day.opensAt === null
              ? t('Closed')
              : `${day.opensAt}–${day.closesAt}`}
          </Text>
        </View>
      ))}
      <Text variant="caption" tone="subtle" style={styles.timezone}>
        {t('Times are shown in {{timezone}}.', {
          timezone: hours.timezone,
        })}
      </Text>
    </Card>
  );
};
