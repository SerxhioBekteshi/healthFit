import { z } from 'zod';
import { isoDateSchema } from '../common';
import { OFFER_PALETTE_IDS } from './palettes';
import { OFFER_PERK_ICON_IDS } from './perk-icons';

export { OFFER_PALETTE_IDS, OFFER_PALETTES } from './palettes';
export { OFFER_PERK_ICON_IDS } from './perk-icons';

export const MAX_OFFER_ITEMS = 60;

export const priceOfferFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Offer name is required.')
      .max(80, 'Offer name is too long.'),
    inclusions: z
      .array(
        z
          .string()
          .trim()
          .min(1, 'Included perk cannot be empty.')
          .max(120, 'Included perk is too long.')
      )
      .max(12, 'Too many included perks.')
      .default([]),
    inclusionIcons: z
      .array(z.enum(OFFER_PERK_ICON_IDS, { error: 'Choose a perk icon.' }))
      .max(12, 'Too many included perks.')
      .default([]),
    paletteId: z
      .enum(OFFER_PALETTE_IDS, { error: 'Choose an offer palette.' })
      .default('silver_gold'),
    startDate: isoDateSchema,
    endDate: isoDateSchema,
    items: z
      .array(
        z.object({
          planId: z.string().min(1, 'Select a plan.'),
          price: z
            .number({ error: 'Price must be a number.' })
            .gt(0, 'Price must be greater than 0.')
            .max(100000, 'Price is too high.'),
        })
      )
      .min(1, 'Add at least one plan to the offer.')
      .max(MAX_OFFER_ITEMS, 'Too many plans in one offer.'),
  })
  .refine((offer) => offer.endDate >= offer.startDate, {
    message: 'End date must be the same or after start date.',
    path: ['endDate'],
  })
  .refine(
    (offer) =>
      offer.inclusionIcons.length === 0 ||
      offer.inclusionIcons.length === offer.inclusions.length,
    {
      message: 'Choose one icon for each included perk.',
      path: ['inclusionIcons'],
    }
  )
  .refine(
    (offer) =>
      new Set(offer.items.map((item) => item.planId)).size ===
      offer.items.length,
    { message: 'A plan can only be in an offer once.', path: ['items'] }
  );

export type PriceOfferFormValues = z.infer<typeof priceOfferFormSchema>;
