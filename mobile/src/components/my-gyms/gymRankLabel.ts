import type { t as translate } from '@/i18n';

// Primary, secondary and third read naturally; any further gym is just numbered.
export const gymRankLabel = (t: typeof translate, rank: number): string => {
  if (rank === 1) return t('Primary');
  if (rank === 2) return t('Secondary');
  if (rank === 3) return t('Third');
  return t('Gym #{{rank}}', { rank });
};
