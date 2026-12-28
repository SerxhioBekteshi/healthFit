import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { OptionSheet } from '@/components/settings/OptionSheet';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import type { GymLocation } from '@gym/shared/types';

interface LocationFilterProps {
  locations: Pick<GymLocation, 'id' | 'name'>[];
  selected: Pick<GymLocation, 'id' | 'name'> | null;
  onChange: (locationId: string) => void;
  allOption?: boolean;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { alignItems: 'center' },
    filter: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: theme.spacing.xs,
      maxWidth: 240,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    name: { flexShrink: 1 },
  });

export const LocationFilter: React.FC<LocationFilterProps> = ({
  locations,
  selected,
  onChange,
  allOption = false,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Gym location')}
        accessibilityHint={selected?.name ?? t('All locations')}
        disabled={locations.length === 1 && !allOption}
        onPress={() => setOpen(true)}
        style={styles.filter}
      >
        <Icon name="location-outline" size={16} color="accent" />
        <Text variant="caption" numberOfLines={1} style={styles.name}>
          {selected?.name ?? t('All locations')}
        </Text>
        {locations.length > 1 || allOption ? <Icon name="chevron-down" size={14} color="textMuted" /> : null}
      </Pressable>
      <OptionSheet
        visible={open}
        title={t('Gym location')}
        options={[
          ...(allOption ? [{ value: '', title: t('All locations') }] : []),
          ...locations.map((item) => ({ value: item.id, title: item.name })),
        ]}
        value={selected?.id ?? ''}
        onSelect={onChange}
        onClose={() => setOpen(false)}
      />
    </View>
  );
};
