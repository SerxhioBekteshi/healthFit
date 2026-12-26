import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GymCard } from '@/components/community/GymCard';
import { Banner } from '@/components/ui/Banner';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { InfiniteList } from '@/components/ui/InfiniteList';
import { SelectableCard } from '@/components/ui/SelectableCard';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useExploreGyms, useJoinAnotherGym } from '@/hooks/my-gyms';
import { useTranslation } from '@/i18n';
import { useThemedStyles, type Theme } from '@/theme';
import { countryNames } from '@/utils/countries';
import type { CommunityGym } from '@gym/shared/types';

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: { gap: theme.spacing.md },
  });

export default function ExploreGymsScreen(): React.ReactElement {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const [city, setCity] = useState<string>();
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const gyms = useExploreGyms(city);
  const join = useJoinAnotherGym();
  const [chosen, setChosen] = useState<CommunityGym | null>(null);
  const first = gyms.data?.pages[0];
  const list = gyms.data?.pages.flatMap((page) => page.gyms);
  const selectedCity = city ?? first?.city ?? 'all';
  const filteredCities = first?.cities.filter((value) =>
    value.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
  );
  const closeCityPicker = (): void => {
    setCityPickerOpen(false);
    setSearch('');
  };
  const chooseCity = (value: string): void => {
    setCity(value);
    closeCityPicker();
  };

  return (
    <>
      <InfiniteList
        data={list}
        query={gyms}
        keyExtractor={(gym) => gym.id}
        renderItem={(gym) => (
          <GymCard
            gym={gym}
            onStart={setChosen}
            actionLabel={t('Join and view plans')}
          />
        )}
        emptyTitle={
          first?.city
            ? t('No other gyms in {{city}}. Try another city.', {
                city: first.city,
              })
            : t('No other gyms are available in your country right now.')
        }
        header={
          first ? (
            <View style={styles.header}>
              <Text variant="body" tone="muted">
                {t(
                  'Other gyms in {{country}}. Join one to see its membership plans.',
                  {
                    country: countryNames[first.country],
                  }
                )}
              </Text>
              <Button
                label={`${t('City')}: ${selectedCity === 'all' ? t('All cities') : selectedCity}`}
                variant="secondary"
                onPress={() => setCityPickerOpen(true)}
              />
            </View>
          ) : undefined
        }
      />
      <BottomSheet
        visible={cityPickerOpen}
        title={t('City')}
        onClose={closeCityPicker}
        cancelLabel={t('Close')}
      >
        <TextField
          label={t('Search cities')}
          value={search}
          onChangeText={setSearch}
        />
        {!search.trim() ? (
          <SelectableCard
            title={t('All cities')}
            selected={selectedCity === 'all'}
            onPress={() => chooseCity('all')}
          />
        ) : null}
        {filteredCities?.map((value) => (
          <SelectableCard
            key={value}
            title={value}
            selected={selectedCity === value}
            onPress={() => chooseCity(value)}
          />
        ))}
        {filteredCities?.length === 0 && search.trim() ? (
          <Text variant="body" tone="muted">
            {t('No cities match your search.')}
          </Text>
        ) : null}
      </BottomSheet>
      <BottomSheet
        visible={chosen !== null}
        title={t('Join {{gym}}?', { gym: chosen?.name ?? '' })}
        description={t(
          'Your account will be added to this gym. Memberships and balances stay separate for each gym.'
        )}
        onClose={() => setChosen(null)}
        submitLabel={t('Join and view plans')}
        onSubmit={() => {
          if (!chosen) return;
          join.mutate(chosen.id, {
            onSuccess: () => {
              setChosen(null);
              router.replace('/(tabs)/membership');
            },
          });
        }}
        isSubmitting={join.isPending}
      >
        {join.error ? (
          <Banner tone="danger" message={join.error.message} />
        ) : null}
      </BottomSheet>
    </>
  );
}
