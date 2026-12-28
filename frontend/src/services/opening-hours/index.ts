import { apiClient } from '@/services/api';
import type { LocationOpeningHours, OpeningHours } from '@gym/shared/types';
import type { OpeningHoursValues } from '@gym/shared/validation/opening-hours';

export const openingHoursService = {
  get: () => apiClient.get<OpeningHours>('/opening-hours'),
  update: ({
    locationId,
    input,
  }: {
    locationId: string;
    input: OpeningHoursValues;
  }) =>
    apiClient.put<LocationOpeningHours>(`/opening-hours/${locationId}`, input),
};
