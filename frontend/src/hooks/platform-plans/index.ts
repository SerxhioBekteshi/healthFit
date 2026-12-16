import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { platformPlansService } from '@/services/platform-plans';
import type { PlatformPlanValues } from '@gym/shared/validation/platform-plans';

const plansQueryKey = ['platform-plans'] as const;

// Public: what a gym would pay, for the landing page and the sign-up form.
export const usePlatformOffer = () =>
  useQuery({
    queryKey: ['platform-plans', 'public'],
    queryFn: platformPlansService.offer,
    meta: { silent: true },
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

// Super admin: the tiers the platform sells to gyms.
export const usePlatformPlans = () => {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: plansQueryKey });

  const plansQuery = useQuery({
    queryKey: plansQueryKey,
    queryFn: platformPlansService.list,
  });

  const createPlan = useMutation({
    meta: { success: 'Plan created.' },
    mutationFn: (input: PlatformPlanValues) =>
      platformPlansService.create(input),
    onSuccess: invalidate,
  });

  const updatePlan = useMutation({
    meta: { success: 'Plan updated.' },
    mutationFn: ({ id, input }: { id: string; input: PlatformPlanValues }) =>
      platformPlansService.update(id, input),
    onSuccess: invalidate,
  });

  const setPlanActive = useMutation({
    meta: { success: 'Plan status updated.' },
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      platformPlansService.setActive(id, isActive),
    onSuccess: invalidate,
  });

  return {
    plans: plansQuery.data ?? [],
    isLoading: plansQuery.isLoading,
    error: plansQuery.error,
    createPlan,
    updatePlan,
    setPlanActive,
  };
};
