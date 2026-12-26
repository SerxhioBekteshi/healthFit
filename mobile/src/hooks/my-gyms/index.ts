import {
  useMutation,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { msg } from '@/i18n';
import { useSession } from '@/providers/SessionProvider';
import { myGymsService } from '@/services/my-gyms';
import type { MyGyms } from '@gym/shared/types';
import { queryKeys } from '../query-keys';

// Everything on screen belongs to the gym that was current, so all of it is read again for the new one.
const resetGymData = (queryClient: QueryClient): Promise<void> =>
  queryClient.resetQueries({
    predicate: ({ queryKey }) => queryKey[0] !== queryKeys.myGyms[0],
  });

// The gyms of the signed-in member; the primary-gym prompt waits for it too.
export const useMyGyms = () =>
  useQuery({
    queryKey: queryKeys.myGyms,
    queryFn: myGymsService.list,
  });

export const useExploreGyms = (city?: string) =>
  useInfiniteQuery({
    queryKey: [...queryKeys.myGyms, 'explore', city],
    queryFn: ({ pageParam }) =>
      myGymsService.explore({ city, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

export const useJoinAnotherGym = () => {
  const queryClient = useQueryClient();
  const { refreshUser } = useSession();
  return useMutation({
    meta: { success: msg('Gym added. Choose a membership to subscribe.') },
    mutationFn: (gymId: string) => myGymsService.join({ gymId }),
    onSuccess: async () => {
      await refreshUser();
      await resetGymData(queryClient);
      await queryClient.invalidateQueries({ queryKey: queryKeys.myGyms });
    },
  });
};

// Switching changes the gym the session shows, so the colours, country and every list follow.
export const useSwitchGym = () => {
  const queryClient = useQueryClient();
  const { refreshUser } = useSession();
  return useMutation({
    meta: { success: msg('Now showing this gym.') },
    mutationFn: myGymsService.switchTo,
    onSuccess: async () => {
      await refreshUser();
      await resetGymData(queryClient);
      await queryClient.invalidateQueries({ queryKey: queryKeys.myGyms });
    },
  });
};

export const useSetGymRank = () => {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { success: msg('Your gyms were reordered.') },
    mutationFn: myGymsService.setRank,
    onSuccess: (data: MyGyms) =>
      queryClient.setQueryData(queryKeys.myGyms, data),
  });
};

// Choosing on sign-in updates the primary order and the gym currently shown.
export const useChoosePrimaryGym = () => {
  const queryClient = useQueryClient();
  const { refreshUser } = useSession();
  return useMutation({
    meta: { success: msg('Your primary gym is set.') },
    mutationFn: async (gymId: string): Promise<MyGyms> => {
      await myGymsService.setRank({ gymId, rank: 1 });
      return myGymsService.switchTo({ gymId });
    },
    onSuccess: async (data) => {
      await refreshUser();
      await resetGymData(queryClient);
      queryClient.setQueryData(queryKeys.myGyms, data);
    },
  });
};
