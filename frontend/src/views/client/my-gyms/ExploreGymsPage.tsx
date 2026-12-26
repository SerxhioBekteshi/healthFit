import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { LoadMore } from '@/components/ui/LoadMore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { useConfirm } from '@/hooks/confirm';
import { useExploreGyms, useJoinAnotherGym } from '@/hooks/my-gyms';
import { t } from '@/i18n';
import { countryNames } from '@/utils/constants/countries';
import type { CommunityGym } from '@gym/shared/types';

export const ExploreGymsPage: React.FC = () => {
  const [city, setCity] = useState<string>();
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useExploreGyms(city);
  const join = useJoinAnotherGym();
  const navigate = useNavigate();
  const { confirm, dialog } = useConfirm();
  const first = data?.pages[0];
  const gyms = data?.pages.flatMap((page) => page.gyms) ?? [];

  const askJoin = (gym: CommunityGym): void =>
    confirm({
      title: t('Join {{gym}}?', { gym: gym.name }),
      description: t(
        'Your account will be added to this gym. Memberships and balances stay separate for each gym.'
      ),
      confirmLabel: t('Join and view plans'),
      tone: 'primary',
      onConfirm: () =>
        join.mutate(gym.id, {
          onSuccess: () => navigate('/client/membership'),
        }),
    });

  return (
    <>
      <PageHeader
        eyebrow={t('Explore gyms')}
        title={t('Explore gyms')}
        description={
          first
            ? t(
                'Other gyms in {{country}}. Join one to see its membership plans.',
                {
                  country: countryNames[first.country],
                }
              )
            : t('Find another gym in your country')
        }
      />
      {error ? <Alert>{error.message}</Alert> : null}
      {join.error ? <Alert className="mb-4">{join.error.message}</Alert> : null}
      {first ? (
        <div className="mb-5">
          <FilterSelect
            label={t('City')}
            value={city ?? first.city ?? 'all'}
            options={[
              { value: 'all', label: t('All cities') },
              ...first.cities.map((value) => ({ value, label: value })),
            ]}
            onChange={setCity}
          />
        </div>
      ) : null}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : null}
      {first && gyms.length === 0 ? (
        <Card>
          <p className="text-sm text-bone/60">
            {first.city
              ? t('No other gyms in {{city}}. Try another city.', {
                  city: first.city,
                })
              : t('No other gyms are available in your country right now.')}
          </p>
        </Card>
      ) : null}
      <div className="max-h-[70vh] overflow-y-auto">
        <div className="grid gap-4 md:grid-cols-2">
          {gyms.map((gym) => (
            <Card key={gym.id}>
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-signal/10 text-signal">
                  <Icon name="pin" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-bone">{gym.name}</p>
                  <p className="mt-1 text-sm text-bone/60">
                    {[gym.address, gym.location].filter(Boolean).join(', ')}
                  </p>
                  <p className="mt-1 text-sm text-bone/60">
                    {t('Open {{from}} to {{to}}', {
                      from: gym.opensAt,
                      to: gym.closesAt,
                    })}
                  </p>
                </div>
              </div>
              <Button
                className="mt-4 w-full"
                disabled={join.isPending}
                onClick={() => askJoin(gym)}
              >
                {t('Join and view plans')}
              </Button>
            </Card>
          ))}
        </div>
        <LoadMore
          hasMore={Boolean(hasNextPage)}
          isLoadingMore={isFetchingNextPage}
          loadMoreFailed={isFetchNextPageError}
          onLoadMore={() => void fetchNextPage()}
          itemCount={gyms.length}
          className="py-4"
        />
      </div>
      {dialog}
    </>
  );
};
