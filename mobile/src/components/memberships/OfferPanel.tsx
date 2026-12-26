import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { useMoney } from '@/hooks/money';
import { useTranslation } from '@/i18n';
import { useTheme, useThemedStyles, type Theme } from '@/theme';
import { formatDay } from '@/utils/format';
import { describePlan } from '@/utils/memberships';
import { planTerms } from '@/utils/labels';
import type {
  MembershipPlan,
  OfferPerkIcon,
  PlanOffer,
} from '@gym/shared/types';
import { OFFER_PALETTES } from '@gym/shared/validation/price-offers';

interface OfferPanelProps {
  offer: PlanOffer;
  items: { plan: MembershipPlan; price: number }[];
  disabled: boolean;
  onSelect: (plan: MembershipPlan, price: number) => void;
}

const perkIcons: Record<
  OfferPerkIcon,
  React.ComponentProps<typeof Ionicons>['name']
> = {
  badge: 'ribbon-outline',
  drink: 'cafe-outline',
  dumbbell: 'barbell-outline',
  key: 'key-outline',
  sun: 'sunny-outline',
  bag: 'bag-outline',
  clock: 'time-outline',
  check: 'checkmark-circle-outline',
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    panel: {
      overflow: 'hidden',
      borderRadius: theme.radius.lg,
      borderWidth: 1,
    },
    heading: {
      gap: theme.spacing.xs,
      padding: theme.spacing.lg,
    },
    list: { padding: theme.spacing.sm, gap: theme.spacing.sm },
    inclusions: {
      gap: theme.spacing.sm,
      padding: theme.spacing.lg,
      borderTopWidth: 1,
    },
    inclusion: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      alignItems: 'flex-start',
    },
    inclusionText: { flex: 1 },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.md,
      padding: theme.spacing.md,
      borderRadius: theme.radius.md,
    },
    planName: { flex: 1 },
    prices: { alignItems: 'flex-end', gap: theme.spacing.xs },
    strike: { textDecorationLine: 'line-through' },
    action: {
      margin: theme.spacing.lg,
      marginTop: 0,
      padding: theme.spacing.md,
      borderRadius: theme.radius.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
    },
    disabled: { opacity: 0.5 },
  });

export const OfferPanel: React.FC<OfferPanelProps> = ({
  offer,
  items,
  disabled,
  onSelect,
}) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const { isDark } = useTheme();
  const palette = OFFER_PALETTES[offer.paletteId][isDark ? 'dark' : 'light'];
  const formatMoney = useMoney();

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: palette.background, borderColor: palette.border },
      ]}
    >
      <View
        style={[
          styles.heading,
          { borderBottomColor: palette.border, borderBottomWidth: 1 },
        ]}
      >
        <Text variant="label" style={{ color: palette.accent }}>
          {t('Special offer')}
        </Text>
        <Text variant="title" style={{ color: palette.text }}>
          {offer.name}
        </Text>
        <Text variant="caption" style={{ color: palette.muted }}>
          {t('Valid {{from}} to {{to}}', {
            from: formatDay(offer.startDate),
            to: formatDay(offer.endDate),
          })}
        </Text>
      </View>
      <View style={styles.list}>
        {items.map(({ plan, price }) => {
          const rowStyle = [
            styles.option,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              borderWidth: 1,
            },
            disabled ? styles.disabled : null,
          ];
          const content = (
            <>
              <View style={styles.planName}>
                <Text variant="bodyStrong" style={{ color: palette.text }}>
                  {planTerms.some((term) => term.type === plan.type)
                    ? describePlan(plan)
                    : plan.name}
                </Text>
              </View>
              <View style={styles.prices}>
                <Text
                  variant="caption"
                  style={[
                    price < plan.price ? styles.strike : null,
                    { color: palette.muted },
                  ]}
                >
                  {price < plan.price
                    ? formatMoney(plan.price)
                    : t('Base {{price}}', { price: formatMoney(plan.price) })}
                </Text>
                <Text variant="heading" style={{ color: palette.accent }}>
                  {formatMoney(price)}
                </Text>
              </View>
            </>
          );
          return items.length === 1 ? (
            <View key={plan.id} style={rowStyle}>
              {content}
            </View>
          ) : (
            <Pressable
              key={plan.id}
              accessibilityRole="button"
              disabled={disabled}
              onPress={() => onSelect(plan, price)}
              style={rowStyle}
            >
              {content}
            </Pressable>
          );
        })}
      </View>
      {offer.inclusions.length > 0 ? (
        <View style={[styles.inclusions, { borderTopColor: palette.border }]}>
          <Text variant="label" style={{ color: palette.accent }}>
            {t('Included in this offer')}
          </Text>
          {offer.inclusions.map((inclusion, index) => (
            <View key={index} style={styles.inclusion}>
              <Ionicons
                name={perkIcons[offer.inclusionIcons[index] ?? 'badge']}
                size={18}
                color={palette.accent}
              />
              <Text style={[styles.inclusionText, { color: palette.text }]}>
                {inclusion}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      {items.length === 1 ? (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={() => onSelect(items[0].plan, items[0].price)}
          style={[
            styles.action,
            { backgroundColor: palette.accent },
            disabled ? styles.disabled : null,
          ]}
        >
          <Text variant="bodyStrong" style={{ color: palette.background }}>
            {t('Choose {{name}}', { name: offer.name })}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={palette.background} />
        </Pressable>
      ) : null}
    </View>
  );
};
