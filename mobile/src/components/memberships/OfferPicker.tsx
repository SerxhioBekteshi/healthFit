import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import type {
  MembershipChoice,
  MembershipPlan,
  PlanOffer,
} from '@gym/shared/types';
import { OfferPanel } from './OfferPanel';

interface OfferPickerProps {
  plans: MembershipPlan[];
  disabled: boolean;
  onSelect: (choice: MembershipChoice) => void;
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({ stack: { gap: theme.spacing.md } });

export const OfferPicker: React.FC<OfferPickerProps> = ({
  plans,
  disabled,
  onSelect,
}) => {
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();
  const offers = new Map<
    string,
    { offer: PlanOffer; items: { plan: MembershipPlan; price: number }[] }
  >();
  for (const plan of plans) {
    for (const offer of plan.offers) {
      const group = offers.get(offer.id) ?? { offer, items: [] };
      group.items.push({ plan, price: offer.price });
      offers.set(offer.id, group);
    }
  }
  if (offers.size === 0) return null;

  return (
    <View style={styles.stack}>
      <SectionHeader title={t('Special offers')} />
      {[...offers.values()].map((group) => (
        <OfferPanel
          key={group.offer.id}
          offer={group.offer}
          items={group.items}
          disabled={disabled}
          onSelect={(plan, price) =>
            onSelect({
              plan,
              offer: { ...group.offer, price },
            })
          }
        />
      ))}
    </View>
  );
};
