import { apiClient } from '@/services/api';
import type { GymThemeSettings } from '@gym/shared/types';
import type { GymThemeValues } from '@gym/shared/validation/gym-themes';

export const gymThemesService = {
  get: () => apiClient.get<GymThemeSettings>('/gym-themes'),
  update: (input: GymThemeValues) =>
    apiClient.put<GymThemeSettings>('/gym-themes', input),
};
