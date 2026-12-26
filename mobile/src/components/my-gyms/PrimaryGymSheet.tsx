import React, { useState } from 'react';
import { Banner } from '@/components/ui/Banner';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { SelectableCard } from '@/components/ui/SelectableCard';
import { useChoosePrimaryGym, useMyGyms } from '@/hooks/my-gyms';
import { useTranslation } from '@/i18n';
import type { MyGyms } from '@gym/shared/types';

// Ask only when the member has several gyms but has not chosen a primary.
export const PrimaryGymSheet: React.FC = () => {
  const { data } = useMyGyms();
  return data?.needsPrimary ? <PrimaryGymChoice data={data} /> : null;
};

const PrimaryGymChoice: React.FC<{ data: MyGyms }> = ({ data }) => {
  const { t } = useTranslation();
  const choose = useChoosePrimaryGym();
  const [dismissed, setDismissed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const selected =
    picked ??
    data.gyms.find((gym) => gym.isCurrent)?.gymId ??
    data.gyms[0]?.gymId ??
    null;

  return (
    <BottomSheet
      visible={!dismissed && data.needsPrimary}
      title={t('Choose your primary gym')}
      description={t(
        'You are a member of several gyms. Which one do you want to show as your primary gym? You can change it any time in My subscriptions.'
      )}
      onClose={() => setDismissed(true)}
      cancelLabel={t('Decide later')}
      submitLabel={t('Set as primary')}
      submitDisabled={!selected}
      isSubmitting={choose.isPending}
      onSubmit={() => {
        if (selected)
          choose.mutate(selected, { onSuccess: () => setDismissed(true) });
      }}
    >
      {choose.error ? (
        <Banner tone="danger" message={choose.error.message} />
      ) : null}
      {data.gyms.map((gym) => (
        <SelectableCard
          key={gym.gymId}
          title={gym.name}
          description={gym.location || undefined}
          selected={gym.gymId === selected}
          onPress={() => setPicked(gym.gymId)}
        />
      ))}
    </BottomSheet>
  );
};
