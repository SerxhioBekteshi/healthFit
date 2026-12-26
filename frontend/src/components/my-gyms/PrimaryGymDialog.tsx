import React, { useState } from 'react';
import { gymRankLabel } from './gymRankLabel';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useChoosePrimaryGym, useMyGyms } from '@/hooks/my-gyms';
import { useSession } from '@/hooks/session';
import { t } from '@/i18n';
import type { MyGyms } from '@gym/shared/types';

// Asked when the member signs in with more than one gym, even when a primary was chosen before.
export const PrimaryGymDialog: React.FC = () => {
  const { user } = useSession();
  const isMember = user?.role === 'client' && user.gymId !== null;
  const { data } = useMyGyms(isMember);
  return data && isMember ? <PrimaryGymChoice data={data} /> : null;
};

const PrimaryGymChoice: React.FC<{ data: MyGyms }> = ({ data }) => {
  const choose = useChoosePrimaryGym();
  const [dismissed, setDismissed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [promptOnEntry] = useState(data.gyms.length > 1);

  if (!promptOnEntry) return null;

  const selected =
    picked ??
    data.gyms.find((gym) => gym.isCurrent)?.gymId ??
    data.gyms[0]?.gymId ??
    null;

  return (
    <Modal
      isOpen={!dismissed}
      title={t('Choose your primary gym')}
      description={t(
        'You are a member of several gyms. Which one do you want to show as your primary gym? You can change it any time in My subscriptions.'
      )}
      onClose={() => setDismissed(true)}
      footer={
        <>
          <Button variant="secondary" onClick={() => setDismissed(true)}>
            {t('Decide later')}
          </Button>
          <Button
            loading={choose.isPending}
            disabled={!selected}
            onClick={() =>
              selected &&
              choose.mutate(selected, { onSuccess: () => setDismissed(true) })
            }
          >
            {t('Set as primary')}
          </Button>
        </>
      }
    >
      <div role="radiogroup" className="grid gap-2">
        {data.gyms.map((gym) => {
          const isSelected = gym.gymId === selected;
          return (
            <button
              key={gym.gymId}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setPicked(gym.gymId)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                isSelected
                  ? 'border-signal/60 bg-signal/[0.08]'
                  : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <Avatar name={gym.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-bone">
                  {gym.name}
                </span>
                {gym.location ? (
                  <span className="block truncate text-xs text-bone/50">
                    {gym.location}
                  </span>
                ) : null}
              </span>
              {isSelected ? (
                <span className="text-xs font-medium text-signal">
                  {gymRankLabel(1)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </Modal>
  );
};
