import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipRow } from '@/components/ui/ChipRow';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import { formatDay } from '@/utils/format';
import { gymRankLabel } from './gymRankLabel';
import type { MyGym } from '@gym/shared/types';

interface MyGymCardProps {
  gym: MyGym;
  gymCount: number;
  onSwitch: (gymId: string) => void;
  onRank: (gymId: string, rank: number) => void;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    stack: { gap: theme.spacing.sm },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.sm,
    },
    name: { flex: 1 },
  });

// One gym of the member: its membership, the order (primary, secondary, ...) and a switch to look at it.
export const MyGymCard: React.FC<MyGymCardProps> = ({
  gym,
  gymCount,
  onSwitch,
  onRank,
}) => {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const { membership } = gym;

  const membershipLine = !membership
    ? t('No active membership')
    : membership.status === 'upcoming'
      ? t('{{plan}} starts {{date}}', {
          plan: membership.planName,
          date: formatDay(membership.startDate),
        })
      : t('{{plan}} until {{date}}', {
          plan: membership.planName,
          date: formatDay(membership.endDate),
        });

  return (
    <Card style={styles.stack}>
      <View style={styles.header}>
        <Text variant="heading" style={styles.name}>
          {gym.name}
        </Text>
        {gym.isCurrent ? (
          <Badge label={t('Showing now')} tone="success" />
        ) : null}
      </View>
      {gym.location ? (
        <Text variant="body" tone="muted">
          {gym.location}
        </Text>
      ) : null}
      <Text variant="body">{membershipLine}</Text>
      {gymCount > 1 ? (
        <>
          <Text variant="caption" tone="muted">
            {t('Order')}
          </Text>
          <ChipRow
            options={Array.from({ length: gymCount }, (_, index) => ({
              value: index + 1,
              label: gymRankLabel(t, index + 1),
            }))}
            value={gym.rank}
            onChange={(rank) => {
              if (rank !== gym.rank) onRank(gym.gymId, rank);
            }}
          />
        </>
      ) : null}
      {gym.isCurrent ? null : (
        <Button
          label={t('Show this gym')}
          variant="secondary"
          size="sm"
          onPress={() => onSwitch(gym.gymId)}
        />
      )}
    </Card>
  );
};
