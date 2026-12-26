import React from 'react';
import { fieldInputClass } from '@/components/common/FormField';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { t } from '@/i18n';
import { formatDay } from '@/utils/format';
import { gymRankLabel } from './gymRankLabel';
import type { MyGym } from '@gym/shared/types';

interface MyGymRowProps {
  gym: MyGym;
  gymCount: number;
  isBusy: boolean;
  onSwitch: (gymId: string) => void;
  onRank: (gymId: string, rank: number) => void;
}

const membershipLine = (gym: MyGym): string => {
  const { membership } = gym;
  if (!membership) return t('No active membership');
  return membership.status === 'upcoming'
    ? t('{{plan}} starts {{date}}', {
        plan: membership.planName,
        date: formatDay(membership.startDate),
      })
    : t('{{plan}} until {{date}}', {
        plan: membership.planName,
        date: formatDay(membership.endDate),
      });
};

// One gym of the member: its membership, the order (primary, secondary, ...) and a switch to look at it.
export const MyGymRow: React.FC<MyGymRowProps> = ({
  gym,
  gymCount,
  isBusy,
  onSwitch,
  onRank,
}) => (
  <li
    className={`rounded-xl border p-4 ${
      gym.isCurrent
        ? 'border-signal/40 bg-signal/[0.06]'
        : 'border-white/10 bg-white/[0.03]'
    }`}
  >
    <div className="flex items-start gap-3">
      <Avatar name={gym.name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-bone">{gym.name}</p>
          {gym.isCurrent ? (
            <Badge tone="success">{t('Showing now')}</Badge>
          ) : null}
        </div>
        {gym.location ? (
          <p className="truncate text-xs text-bone/50">{gym.location}</p>
        ) : null}
        <p className="mt-1 text-xs text-bone/70">{membershipLine(gym)}</p>
      </div>
    </div>

    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      {gymCount > 1 ? (
        <label className="flex items-center gap-2 text-xs text-bone/60">
          {t('Order')}
          <select
            aria-label={t('Order of {{gym}}', { gym: gym.name })}
            className={`${fieldInputClass} !w-auto !py-1.5`}
            value={gym.rank}
            disabled={isBusy}
            onChange={(event) => onRank(gym.gymId, Number(event.target.value))}
          >
            {Array.from({ length: gymCount }, (_, index) => (
              <option key={index} value={index + 1}>
                {gymRankLabel(index + 1)}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <span />
      )}
      {gym.isCurrent ? null : (
        <Button
          size="sm"
          variant="secondary"
          disabled={isBusy}
          onClick={() => onSwitch(gym.gymId)}
        >
          {t('Show this gym')}
        </Button>
      )}
    </div>
  </li>
);
