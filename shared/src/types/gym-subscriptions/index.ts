import type { CurrencyCode, GymAddress } from '../gyms';

export type GymSubscriptionCycle = 'monthly' | 'yearly';

export type GymSubscriptionStatus =
  'trialing' | 'active' | 'past_due' | 'cancelled';

export interface GymSubscription {
  id: string;
  gymId: string;
  gymName: string;
  // The tier the terms were copied from; null for a custom deal or a deleted tier.
  planId: string | null;
  planName: string;
  cycle: GymSubscriptionCycle;
  // Price of one billing period, without the custom domain add-on.
  price: number;
  // One-time onboarding fee, charged with the first payment.
  setupFee: number;
  setupFeePaid: boolean;
  // Null means unlimited.
  maxLocations: number | null;
  // Add-on price per billing period; null means the gym does not have a custom domain.
  customDomainPrice: number | null;
  // What the next payment charges: one period, the add-on and the setup fee while it is unpaid.
  amountDue: number;
  paymentOverdue: boolean;
  // Only an already-paid subscription whose next period is due can use hosted card checkout.
  renewalAvailable: boolean;
  locations: number;
  // The currency of the gym the subscription belongs to.
  currency: CurrencyCode;
  status: GymSubscriptionStatus;
  startDate: string;
  currentPeriodEnd: string;
  nextPaymentDue: string;
  createdAt: string;
  updatedAt: string;
}

export interface GymSubscriptionPayment {
  id: string;
  subscriptionId: string;
  gymId: string;
  gymName: string;
  planName: string;
  amount: number;
  // The part of the amount that was the one-time setup fee.
  setupFeeAmount: number;
  currency: CurrencyCode;
  paymentMethod: 'card' | 'bank_transfer' | 'online';
  paidAt: string;
  providerReference: string;
}

// Gyms that were closed because their subscription was not paid.
export interface SuspendOverdueResult {
  suspended: number;
}

// A gym admin's view of what the gym pays the platform and where it is reached.
export interface MyGymBilling {
  // Null while the platform has not started a subscription for the gym.
  subscription: GymSubscription | null;
  payments: GymSubscriptionPayment[];
  address: GymAddress;
  checkoutMode: 'demo' | 'stripe' | 'unavailable';
  suspendedForNonPayment: boolean;
}
