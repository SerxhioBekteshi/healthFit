import { apiClient } from '@/services/api';
import type {
  GymSubscription,
  GymSubscriptionPayment,
  MyGymBilling,
  SuspendOverdueResult,
  CardSummary,
} from '@gym/shared/types';
import type {
  CreateGymSubscriptionValues,
  SubscriptionPaymentValues,
  UpdateGymSubscriptionValues,
} from '@gym/shared/validation/gym-subscriptions';

export const gymSubscriptionsService = {
  list: () => apiClient.get<GymSubscription[]>('/gym-subscriptions'),
  // Gym admin: the gym's own plan, payments and address.
  mine: () => apiClient.get<MyGymBilling>('/gym-subscriptions/mine'),
  startRenewal: () =>
    apiClient.post<{ url: string }>('/gym-subscriptions/mine/checkout'),
  demoRenewal: (card: CardSummary) =>
    apiClient.post<MyGymBilling>('/gym-subscriptions/mine/demo-renewal', card),
  payments: () => apiClient.get<GymSubscriptionPayment[]>('/billings'),
  create: (input: CreateGymSubscriptionValues) =>
    apiClient.post<GymSubscription>('/gym-subscriptions', input),
  update: (id: string, input: UpdateGymSubscriptionValues) =>
    apiClient.patch<GymSubscription>(`/gym-subscriptions/${id}`, input),
  setStatus: (id: string, status: 'active' | 'cancelled') =>
    apiClient.patch<GymSubscription>(`/gym-subscriptions/${id}/status`, {
      status,
    }),
  recordPayment: (id: string, input: SubscriptionPaymentValues) =>
    apiClient.post<GymSubscription>(`/gym-subscriptions/${id}/payments`, input),
  suspendOverdue: () =>
    apiClient.post<SuspendOverdueResult>('/gym-subscriptions/suspend-overdue'),
};
