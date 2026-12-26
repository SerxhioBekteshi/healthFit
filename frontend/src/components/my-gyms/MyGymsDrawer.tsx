import React from 'react';
import { MyGymRow } from './MyGymRow';
import { Alert } from '@/components/ui/Alert';
import { Drawer } from '@/components/ui/Drawer';
import { Skeleton } from '@/components/ui/Skeleton';
import { useMyGyms, useSetGymRank, useSwitchGym } from '@/hooks/my-gyms';
import { t } from '@/i18n';

interface MyGymsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// A member's gyms from the profile menu: switch the one shown and set primary, secondary, third.
export const MyGymsDrawer: React.FC<MyGymsDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { data, isLoading, error } = useMyGyms(isOpen);
  const switchGym = useSwitchGym();
  const setRank = useSetGymRank();
  const isBusy = switchGym.isPending || setRank.isPending;

  return (
    <Drawer
      isOpen={isOpen}
      title={t('My subscriptions')}
      description={t(
        'Your gyms and memberships. Show the gym you want to see, and choose which one is primary.'
      )}
      onClose={onClose}
      showSubmit={false}
      cancelLabel={t('Close')}
    >
      {isLoading ? (
        <div className="grid gap-3" aria-busy="true" aria-label={t('Loading')}>
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : error || !data ? (
        <Alert>{t('Could not load your gyms. Please try again.')}</Alert>
      ) : (
        <ul className="grid gap-3">
          {data.gyms.map((gym) => (
            <MyGymRow
              key={gym.gymId}
              gym={gym}
              gymCount={data.gyms.length}
              isBusy={isBusy}
              onSwitch={(gymId) =>
                switchGym.mutate({ gymId }, { onSuccess: onClose })
              }
              onRank={(gymId, rank) => setRank.mutate({ gymId, rank })}
            />
          ))}
        </ul>
      )}
    </Drawer>
  );
};
