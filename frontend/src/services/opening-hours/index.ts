import { apiClient } from '@/services/api';
import type { OpeningHours } from '@gym/shared/types';
import type { OpeningHoursValues } from '@gym/shared/validation/opening-hours';

export const openingHoursService = {
  get: () => apiClient.get<OpeningHours>('/opening-hours'),
  update: (input: OpeningHoursValues) =>
    apiClient.put<OpeningHours>('/opening-hours', input),
};
