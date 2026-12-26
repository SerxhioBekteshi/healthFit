import { apiClient } from '@/api/client';
import type { ExploreGyms, MyGyms } from '@gym/shared/types';
import type {
  ExploreGymsQuery,
  MyGymRankValues,
  MyGymSwitchValues,
} from '@gym/shared/validation/my-gyms';

// The member's own gyms; the server derives who they are from the session.
export const myGymsService = {
  list: () => apiClient.get<MyGyms>('/my-gyms'),
  explore: ({ city, cursor }: ExploreGymsQuery = {}) =>
    apiClient.get<ExploreGyms>('/my-gyms/explore', { city, cursor }),
  join: (values: MyGymSwitchValues) =>
    apiClient.post<MyGyms>('/my-gyms/join', values),
  setRank: (values: MyGymRankValues) =>
    apiClient.put<MyGyms>('/my-gyms/rank', values),
  switchTo: (values: MyGymSwitchValues) =>
    apiClient.put<MyGyms>('/my-gyms/current', values),
};
