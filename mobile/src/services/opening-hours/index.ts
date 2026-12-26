import { apiClient } from '@/api/client';
import type { OpeningHours } from '@gym/shared/types';

export const openingHoursService = {
  get: () => apiClient.get<OpeningHours>('/opening-hours'),
};
