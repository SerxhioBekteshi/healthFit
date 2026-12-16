import { apiClient } from '@/services/api';
import type { PlatformPlan, PublicPlatformOffer } from '@gym/shared/types';
import type { PlatformPlanValues } from '@gym/shared/validation/platform-plans';

export const platformPlansService = {
  // Public: the active tiers for the landing page and the sign-up form.
  offer: () => apiClient.get<PublicPlatformOffer>('/platform-plans/public'),
  list: () => apiClient.get<PlatformPlan[]>('/platform-plans'),
  create: (input: PlatformPlanValues) =>
    apiClient.post<PlatformPlan>('/platform-plans', input),
  update: (id: string, input: PlatformPlanValues) =>
    apiClient.patch<PlatformPlan>(`/platform-plans/${id}`, input),
  setActive: (id: string, isActive: boolean) =>
    apiClient.patch<PlatformPlan>(`/platform-plans/${id}/status`, {
      isActive,
    }),
};
