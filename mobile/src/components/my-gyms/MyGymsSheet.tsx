import React from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Banner } from '@/components/ui/Banner';
import { LoadingView } from '@/components/ui/LoadingView';
import { useMyGyms, useSetGymRank, useSwitchGym } from '@/hooks/my-gyms';
import { useTranslation } from '@/i18n';
import { MyGymCard } from './MyGymCard';

interface MyGymsSheetProps {
  visible: boolean;
  onClose: () => void;
}

// The member's gyms from Profile: show another gym, and set primary, secondary, third.
export const MyGymsSheet: React.FC<MyGymsSheetProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useTranslation();
  const { data, isLoading, error } = useMyGyms();
  const switchGym = useSwitchGym();
  const setRank = useSetGymRank();

  return (
    <BottomSheet
      visible={visible}
      title={t('My subscriptions')}
      description={t(
        'Your gyms and memberships. Show the gym you want to see, and choose which one is primary.'
      )}
      onClose={onClose}
      cancelLabel={t('Close')}
    >
      {isLoading ? <LoadingView /> : null}
      {error || switchGym.error || setRank.error ? (
        <Banner
          tone="danger"
          message={
            (switchGym.error ?? setRank.error ?? error)?.message ??
            t('Could not load your gyms. Please try again.')
          }
        />
      ) : null}
      {data?.gyms.map((gym) => (
        <MyGymCard
          key={gym.gymId}
          gym={gym}
          gymCount={data.gyms.length}
          onSwitch={(gymId) =>
            switchGym.mutate({ gymId }, { onSuccess: onClose })
          }
          onRank={(gymId, rank) => setRank.mutate({ gymId, rank })}
        />
      ))}
    </BottomSheet>
  );
};
