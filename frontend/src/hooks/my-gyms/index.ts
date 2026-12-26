import {
  useMutation,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { myGymsService } from '@/services/my-gyms';
import type { MyGyms } from '@gym/shared/types';

const myGymsKey = ['my-gyms'] as const;

// Everything on screen belongs to the gym that was current, so all of it is read again for the new one.
// The session and the member's gym list stay mounted while tenant data is reset; otherwise
// the primary-gym prompt would remount immediately after choosing and show a second time.
const reloadForGym = async (queryClient: QueryClient): Promise<void> => {
  await queryClient.invalidateQueries({ queryKey: ['me'] });
  await queryClient.resetQueries({
    predicate: ({ queryKey }) =>
      queryKey[0] !== 'me' && queryKey[0] !== 'my-gyms',
  });
};

// The gyms of a signed-in member; `enabled` is false for staff, who have no member gyms.
export const useMyGyms = (enabled = true) =>
  useQuery({
    queryKey: myGymsKey,
    queryFn: myGymsService.list,
    enabled,
  });

export const useExploreGyms = (city?: string) =>
  useInfiniteQuery({
    queryKey: ['my-gyms', 'explore', city],
    queryFn: ({ pageParam }) =>
      myGymsService.explore({ city, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

export const useJoinAnotherGym = () => {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { success: 'Gym added. Choose a membership to subscribe.' },
    mutationFn: (gymId: string) => myGymsService.join({ gymId }),
    onSuccess: async (data: MyGyms) => {
      queryClient.setQueryData(myGymsKey, data);
      await queryClient.invalidateQueries({ queryKey: ['my-gyms', 'explore'] });
      await reloadForGym(queryClient);
    },
  });
};

export const useSwitchGym = () => {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { success: 'Now showing this gym.' },
    mutationFn: myGymsService.switchTo,
    onSuccess: async (data: MyGyms) => {
      queryClient.setQueryData(myGymsKey, data);
      await reloadForGym(queryClient);
    },
  });
};

export const useSetGymRank = () => {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { success: 'Your gyms were reordered.' },
    mutationFn: myGymsService.setRank,
    onSuccess: (data: MyGyms) => queryClient.setQueryData(myGymsKey, data),
  });
};

// Choosing on sign-in updates the primary order and the gym currently shown.
export const useChoosePrimaryGym = () => {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { success: 'Your primary gym is set.' },
    mutationFn: async (gymId: string): Promise<MyGyms> => {
      await myGymsService.setRank({ gymId, rank: 1 });
      return myGymsService.switchTo({ gymId });
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(myGymsKey, data);
      await reloadForGym(queryClient);
    },
  });
};
