import { z } from 'zod';
import { activeStatusSchema } from '../common';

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

export const platformPlanSchema = z.object({
  name: z.string().trim().min(1, 'Plan name is required.').max(100),
  currency: z.enum(['ALL', 'EUR', 'GBP'], { error: 'Choose the currency.' }),
  monthlyPrice: price,
  yearlyPrice: price,
  setupFee: price,
  customDomainMonthlyPrice: price,
  maxLocations: limit,
});

export const platformPlanStatusSchema = activeStatusSchema;

export type PlatformPlanValues = z.infer<typeof platformPlanSchema>;
