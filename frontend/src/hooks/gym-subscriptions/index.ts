import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { gymSubscriptionsService } from '@/services/gym-subscriptions';
import { gymsService } from '@/services/gyms';
import type { CardSummary } from '@gym/shared/types';
import type {
  CreateGymSubscriptionValues,
  SubscriptionPaymentValues,
  UpdateGymSubscriptionValues,
} from '@gym/shared/validation/gym-subscriptions';

const subscriptionsKey = ['gym-subscriptions'] as const;
const paymentsKey = ['billings'] as const;
const myBillingKey = ['gym-subscriptions', 'mine'] as const;

// Gym admin: the gym's own plan and address, and the check of its own domain's DNS records.
export const useMyBilling = (awaitingSessionId: string | null = null) => {
  const queryClient = useQueryClient();
  const billingQuery = useQuery({
    queryKey: myBillingKey,
    queryFn: gymSubscriptionsService.mine,
    refetchInterval: (query) =>
      awaitingSessionId && !query.state.data?.payments.some(
        (payment) => payment.providerReference === awaitingSessionId
      )
        ? 5000
        : false,
  });

  const startRenewal = useMutation({
    meta: { success: 'Opening secure checkout.' },
    mutationFn: gymSubscriptionsService.startRenewal,
    onSuccess: ({ url }) => window.location.assign(url),
  });

  const demoRenewal = useMutation({
    meta: { success: 'Demo renewal recorded. No money was transferred.' },
    mutationFn: (card: CardSummary) => gymSubscriptionsService.demoRenewal(card),
    onSuccess: (billing) => {
      queryClient.setQueryData(myBillingKey, billing);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dashboard', 'gym'] }),
        queryClient.invalidateQueries({ queryKey: ['me'] }),
      ]);
    },
  });

  const verifyOwnDomain = useMutation({
    meta: { success: 'Domain verified.' },
    mutationFn: () => gymsService.verifyOwnDomain(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myBillingKey }),
  });

  return {
    billing: billingQuery.data ?? null,
    isLoading: billingQuery.isLoading,
    error: billingQuery.error,
    verifyOwnDomain,
    startRenewal,
    demoRenewal,
  };
};

export const useGymSubscriptions = () => {
  const queryClient = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: subscriptionsKey }),
      queryClient.invalidateQueries({ queryKey: paymentsKey }),
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'platform'] }),
    ]);
  };

  const subscriptionsQuery = useQuery({
    queryKey: subscriptionsKey,
    queryFn: gymSubscriptionsService.list,
  });

  const paymentsQuery = useQuery({
    queryKey: paymentsKey,
    queryFn: gymSubscriptionsService.payments,
  });

  const createSubscription = useMutation({
    meta: { success: 'Subscription created.' },
    mutationFn: (input: CreateGymSubscriptionValues) =>
      gymSubscriptionsService.create(input),
    onSuccess: invalidate,
  });

  const updateSubscription = useMutation({
    meta: { success: 'Subscription updated.' },
    mutationFn: ({
      subscriptionId,
      input,
    }: {
      subscriptionId: string;
      input: UpdateGymSubscriptionValues;
    }) => gymSubscriptionsService.update(subscriptionId, input),
    onSuccess: invalidate,
  });

  const setSubscriptionStatus = useMutation({
    meta: { success: 'Subscription status updated.' },
    mutationFn: ({
      subscriptionId,
      status,
    }: {
      subscriptionId: string;
      status: 'active' | 'cancelled';
    }) => gymSubscriptionsService.setStatus(subscriptionId, status),
    onSuccess: invalidate,
  });

  const recordPayment = useMutation({
    meta: { success: 'Payment recorded.' },
    mutationFn: ({
      subscriptionId,
      input,
    }: {
      subscriptionId: string;
      input: SubscriptionPaymentValues;
    }) => gymSubscriptionsService.recordPayment(subscriptionId, input),
    onSuccess: invalidate,
  });

  // The gyms it closes change status, so the gyms list refreshes too.
  const suspendOverdue = useMutation({
    meta: { success: 'Unpaid gyms were closed.' },
    mutationFn: () => gymSubscriptionsService.suspendOverdue(),
    onSuccess: async () => {
      await Promise.all([
        invalidate(),
        queryClient.invalidateQueries({ queryKey: ['gyms'] }),
      ]);
    },
  });

  return {
    subscriptions: subscriptionsQuery.data ?? [],
    payments: paymentsQuery.data ?? [],
    isLoading: subscriptionsQuery.isLoading || paymentsQuery.isLoading,
    error: subscriptionsQuery.error ?? paymentsQuery.error,
    createSubscription,
    updateSubscription,
    setSubscriptionStatus,
    recordPayment,
    suspendOverdue,
  };
};
