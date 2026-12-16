import { z } from 'zod';
import { isoDateSchema } from '../common';

export const subscriptionCycleSchema = z.enum(['monthly', 'yearly'], {
  error: 'Select a valid billing cycle.',
});

const price = z
  .number({ error: 'Price must be a number.' })
  .min(0, 'Price cannot be negative.')
  .max(100000, 'Price is too high.');

// Null means unlimited.
const limit = z
  .number({ error: 'Enter a whole number.' })
  .int('Enter a whole number.')
  .min(1, 'The limit must be at least 1.')
  .max(100000, 'The limit is too high.')
  .nullable();

const planFields = {
  planId: z.string().min(1).nullable(),
  planName: z.string().trim().min(1, 'Plan name is required.').max(100),
  cycle: subscriptionCycleSchema,
  price,
  setupFee: price,
  maxLocations: limit,
  // Null means the gym does not have the custom domain add-on.
  customDomainPrice: price.nullable(),
};

export const createGymSubscriptionSchema = z.object({
  gymId: z.string().min(1, 'Gym is required.'),
  startDate: isoDateSchema,
  ...planFields,
});

export const updateGymSubscriptionSchema = z.object(planFields);

// Only these transitions are manual; past due is derived from the due date.
export const subscriptionStatusSchema = z.object({
  status: z.enum(['active', 'cancelled']),
});

// The amount is never taken from the request: a payment settles one period at the plan price.
export const subscriptionPaymentSchema = z.object({
  paymentMethod: z.enum(['card', 'bank_transfer', 'online'], {
    error: 'Select a valid payment method.',
  }),
});

export type CreateGymSubscriptionValues = z.infer<
  typeof createGymSubscriptionSchema
>;
export type UpdateGymSubscriptionValues = z.infer<
  typeof updateGymSubscriptionSchema
>;
export type SubscriptionPaymentValues = z.infer<
  typeof subscriptionPaymentSchema
>;

export interface PlanTermsSource {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  setupFee: number;
  customDomainMonthlyPrice: number;
  maxLocations: number | null;
}

export type SubscriptionTerms = UpdateGymSubscriptionValues;

const cents = (value: number): number => Math.round(value * 100) / 100;

// The terms a subscription copies from a tier: one definition for the form's prefill and the
// server's approval flow. The add-on is charged per billing period, so a yearly cycle pays 12 months.
export const termsFromPlan = (
  plan: PlanTermsSource,
  cycle: UpdateGymSubscriptionValues['cycle'],
  withCustomDomain: boolean
): SubscriptionTerms => ({
  planId: plan.id,
  planName: plan.name,
  cycle,
  price: cycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice,
  setupFee: plan.setupFee,
  maxLocations: plan.maxLocations,
  customDomainPrice: withCustomDomain
    ? cents(plan.customDomainMonthlyPrice * (cycle === 'monthly' ? 1 : 12))
    : null,
});
