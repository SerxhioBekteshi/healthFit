import { z } from 'zod';
import { isoDateSchema } from '../common';
import { COUNTRY_CODES, ownDomainFor, subdomainSchema } from '../gyms';
import { subscriptionCycleSchema } from '../gym-subscriptions';

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter.')
  .regex(/[0-9]/, 'Password must contain a number.');

export const signupRequestSchema = z
  .object({
    ownerName: z.string().trim().min(2, 'Full name is required.'),
    email: z.email('Enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s()]{6,20}$/, 'Enter a valid phone number.'),
    password,
    gymName: z.string().trim().min(2, 'Gym name is required.'),
    country: z.enum(COUNTRY_CODES, { error: 'Choose the country.' }),
    location: z.string().trim().min(2, 'City is required.'),
    address: z.string().trim().min(3, 'Address is required.'),
    locationsCount: z
      .number({ error: 'Enter how many locations you have.' })
      .int('Enter a whole number.')
      .min(1, 'You need at least 1 location.')
      .max(50, 'Contact us for more than 50 locations.'),
    notes: z.string().trim().max(1000, 'Keep it under 1000 characters.'),
    // The tier and billing cycle the owner wants; null leaves it for the platform to agree on.
    planId: z.string().min(1).nullable(),
    cycle: subscriptionCycleSchema,
    // Wanted address on the platform, and whether the gym also wants its own domain (a paid
    // add-on). The domain itself is built from the gym name, never typed in.
    subdomain: subdomainSchema,
    ownDomain: z.boolean(),
    // Hidden field a person never fills in; bots do and are ignored.
    company: z.string().optional(),
  })
  .refine((value) => !value.ownDomain || value.planId !== null, {
    message: 'Choose a plan to add your own domain.',
    path: ['ownDomain'],
  })
  .refine((value) => !value.ownDomain || ownDomainFor(value.gymName) !== '', {
    message: 'Use letters or numbers in the gym name to get your own domain.',
    path: ['ownDomain'],
  });

export type SignupRequestValues = z.infer<typeof signupRequestSchema>;

export const rejectSignupRequestSchema = z.object({
  note: z.string().trim().max(500, 'Keep it under 500 characters.'),
});

export type RejectSignupRequestValues = z.infer<
  typeof rejectSignupRequestSchema
>;

// What the platform decides when it approves: the gym's subdomain and, optionally, the tier it
// starts on (the subscription is created in the same step, with the setup fee and add-on). With
// the add-on the gym's own domain is built from its name.
export const approveSignupRequestSchema = z.object({
  subdomain: subdomainSchema.default(''),
  subscription: z
    .object({
      planId: z.string().min(1, 'Choose a plan.'),
      cycle: subscriptionCycleSchema,
      startDate: isoDateSchema,
      customDomain: z.boolean(),
    })
    .nullable()
    .default(null),
});

export type ApproveSignupRequestValues = z.infer<
  typeof approveSignupRequestSchema
>;
