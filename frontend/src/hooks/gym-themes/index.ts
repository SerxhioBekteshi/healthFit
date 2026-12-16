import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gymThemesService } from '@/services/gym-themes';
import type { GymThemeSettings } from '@gym/shared/types';
import type { GymThemeValues } from '@gym/shared/validation/gym-themes';

const themeQueryKey = ['gym-themes'] as const;

const fallback: GymThemeSettings = { themeId: 'default', available: false };

// Gym admin: the colours of the gym's app. Saving also refreshes `/me`, which the app reads to paint itself.
export const useGymTheme = () => {
  const queryClient = useQueryClient();

  const themeQuery = useQuery({
    queryKey: themeQueryKey,
    queryFn: gymThemesService.get,
  });

  const updateTheme = useMutation({
    meta: { success: 'Colours saved.' },
    mutationFn: (input: GymThemeValues) => gymThemesService.update(input),
    onSuccess: async (saved) => {
      queryClient.setQueryData(themeQueryKey, saved);
      await queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });

  return {
    settings: themeQuery.data ?? fallback,
    isLoading: themeQuery.isLoading,
    error: themeQuery.error,
    updateTheme,
  };
};
