import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { genderSettingsService } from '@/services/gender-settings';
import type { GenderSettings } from '@gym/shared/types';
import type { GenderSettingsValues } from '@gym/shared/validation/gender-settings';

const settingsQueryKey = ['gender-settings'] as const;

const sharedByDefault: GenderSettings = {
  samePricesForGenders: true,
  sameLockersForGenders: true,
};

export const useGenderSettings = () => {
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: settingsQueryKey,
    queryFn: genderSettingsService.get,
  });

  const updateSettings = useMutation({
    meta: { success: 'Settings saved.' },
    mutationFn: (input: GenderSettingsValues) =>
      genderSettingsService.update(input),
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsQueryKey, saved);
    },
  });

  return {
    settings: settingsQuery.data ?? sharedByDefault,
    isLoading: settingsQuery.isLoading,
    error: settingsQuery.error,
    updateSettings,
  };
};
