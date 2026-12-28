import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { DateField } from '@/components/ui/DateField';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import { formatDay } from '@/utils/format';

interface VisitDateFilterProps {
  from?: string;
  to?: string;
  onChange: (from?: string, to?: string) => void;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { alignItems: 'center' },
    filter: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: theme.spacing.xs,
      maxWidth: '100%',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.pill,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    dates: { gap: theme.spacing.md },
  });

export const VisitDateFilter: React.FC<VisitDateFilterProps> = ({ from, to, onChange }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const [open, setOpen] = useState(false);
  const [openField, setOpenField] = useState<'from' | 'to' | null>(null);
  const [draftFrom, setDraftFrom] = useState(from);
  const [draftTo, setDraftTo] = useState(to);
  const invalid = Boolean(draftFrom && draftTo && draftFrom > draftTo);

  const close = (): void => {
    setOpen(false);
    setOpenField(null);
  };

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('Date')}
        onPress={() => {
          setDraftFrom(from);
          setDraftTo(to);
          setOpen(true);
        }}
        style={styles.filter}
      >
        <Icon name="calendar-outline" size={16} color="accent" />
        <Text variant="caption" numberOfLines={1}>
          {from || to
            ? `${from ? formatDay(from) : t('Any')} – ${to ? formatDay(to) : t('Any')}`
            : t('All time')}
        </Text>
        <Icon name="chevron-down" size={14} color="textMuted" />
      </Pressable>
      <BottomSheet
        visible={open}
        title={t('Date')}
        onClose={close}
        submitLabel={t('Apply')}
        onSubmit={() => {
          onChange(draftFrom, draftTo);
          close();
        }}
        submitDisabled={invalid}
      >
        <View style={styles.dates}>
          <DateField label={t('From')} value={draftFrom} onChange={setDraftFrom}
            open={openField === 'from'} onToggle={() => setOpenField(openField === 'from' ? null : 'from')} />
          <DateField label={t('To')} value={draftTo} onChange={setDraftTo}
            open={openField === 'to'} onToggle={() => setOpenField(openField === 'to' ? null : 'to')} />
          {invalid ? (
            <Text variant="caption" tone="danger">{t('The start date must not be after the end date.')}</Text>
          ) : null}
          {draftFrom || draftTo ? (
            <Button label={t('Clear')} variant="ghost" size="sm"
              onPress={() => { setDraftFrom(undefined); setDraftTo(undefined); setOpenField(null); }} />
          ) : null}
        </View>
      </BottomSheet>
    </View>
  );
};
