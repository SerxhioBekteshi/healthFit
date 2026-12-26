import { apiClient } from '@/services/api';
import type { ExploreGyms, MyGyms } from '@gym/shared/types';
import type {
  ExploreGymsQuery,
  MyGymRankValues,
  MyGymSwitchValues,
} from '@gym/shared/validation/my-gyms';

export const myGymsService = {
  list: () => apiClient.get<MyGyms>('/my-gyms'),
  explore: ({ city, cursor }: ExploreGymsQuery = {}) => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (cursor) params.set('cursor', cursor);
    return apiClient.get<ExploreGyms>(
      `/my-gyms/explore${params.size ? `?${params}` : ''}`
    );
  },
  join: (values: MyGymSwitchValues) =>
    apiClient.post<MyGyms>('/my-gyms/join', values),
  setRank: (values: MyGymRankValues) =>
    apiClient.put<MyGyms>('/my-gyms/rank', values),
  switchTo: (values: MyGymSwitchValues) =>
    apiClient.put<MyGyms>('/my-gyms/current', values),
};
