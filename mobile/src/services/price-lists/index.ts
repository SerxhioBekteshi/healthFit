import { apiClient } from '@/api/client';
import type { PriceList } from '@gym/shared/types';

export const priceListsService = {
  get: () => apiClient.get<PriceList>('/price-list'),
};
