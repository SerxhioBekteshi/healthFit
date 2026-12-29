import type {
  Gym as GymRow,
  GymSubscription as SubscriptionRow,
  GymSubscriptionPayment as PaymentRow,
  Prisma,
} from '@prisma/client';
import { todayUtc, formatDateOnly } from '@/utils/dates';
import type {
  GymSubscription,
  GymSubscriptionPayment,
  GymSubscriptionStatus,
} from '@gym/shared/types';

export type SubscriptionWithGym = SubscriptionRow & { gym: GymRow };
export type PaymentWithRefs = PaymentRow & {
  gym: GymRow;
  subscription: SubscriptionRow;
};

export interface SubscriptionUsage {
  locations: number;
}

// Active subscriptions that passed their due date show as past due; trials stay trials.
export const effectiveSubscriptionStatus = (
  row: SubscriptionRow
): GymSubscriptionStatus =>
  row.status === 'active' && row.nextPaymentDue < todayUtc()
    ? 'past_due'
    : row.status;

// One billing period: the plan price plus the custom domain add-on when the gym has it.
export const periodAmount = (
  row: Pick<SubscriptionRow, 'price' | 'customDomainPrice'>
): Prisma.Decimal =>
  row.customDomainPrice ? row.price.add(row.customDomainPrice) : row.price;

// What the next payment charges: a period, plus the one-time setup fee until it has been paid.
export const amountDue = (
  row: Pick<
    SubscriptionRow,
    'price' | 'customDomainPrice' | 'setupFee' | 'setupFeePaidAt'
  >
): Prisma.Decimal =>
  row.setupFeePaidAt ? periodAmount(row) : periodAmount(row).add(row.setupFee);

export const toDto = (
  row: SubscriptionWithGym,
  usage: SubscriptionUsage = { locations: 0 }
): GymSubscription => ({
  id: row.id,
  gymId: row.gymId,
  gymName: row.gym.name,
  planId: row.planId,
  planName: row.planName,
  cycle: row.cycle,
  price: row.price.toNumber(),
  setupFee: row.setupFee.toNumber(),
  setupFeePaid: row.setupFeePaidAt !== null,
  maxLocations: row.maxLocations,
  customDomainPrice: row.customDomainPrice?.toNumber() ?? null,
  amountDue: amountDue(row).toNumber(),
  paymentOverdue:
    (row.status === 'active' || row.status === 'trialing') &&
    row.nextPaymentDue < todayUtc() &&
    amountDue(row).gt(0),
  renewalAvailable:
    row.status === 'active' &&
    row.setupFeePaidAt !== null &&
    row.nextPaymentDue <= todayUtc() &&
    amountDue(row).gt(0),
  locations: usage.locations,
  currency: row.gym.currency,
  status: effectiveSubscriptionStatus(row),
  startDate: formatDateOnly(row.startDate),
  currentPeriodEnd: formatDateOnly(row.currentPeriodEnd),
  nextPaymentDue: formatDateOnly(row.nextPaymentDue),
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

export const toPaymentDto = (row: PaymentWithRefs): GymSubscriptionPayment => ({
  id: row.id,
  subscriptionId: row.subscriptionId,
  gymId: row.gymId,
  gymName: row.gym.name,
  planName: row.subscription.planName,
  amount: row.amount.toNumber(),
  setupFeeAmount: row.setupFeeAmount.toNumber(),
  currency: row.gym.currency,
  paymentMethod: row.paymentMethod as GymSubscriptionPayment['paymentMethod'],
  paidAt: row.paidAt.toISOString(),
  providerReference: row.providerReference,
});
