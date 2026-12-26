// `scheduled` starts later, `ended` is over; `paused` was switched off by the owner.
export type PriceOfferStatus = 'scheduled' | 'active' | 'ended' | 'paused';
export type PriceOfferPaletteId =
  | 'silver_gold'
  | 'emerald_champagne'
  | 'sapphire_copper'
  | 'silver'
  | 'gold'
  | 'ruby'
  | 'emerald'
  | 'sapphire'
  | 'amethyst';
export type OfferPerkIcon =
  'badge' | 'drink' | 'dumbbell' | 'key' | 'sun' | 'bag' | 'clock' | 'check';

export interface PriceOfferItem {
  planId: string;
  planName: string;
  // The plan's regular price now, to show what the offer saves.
  regularPrice: number;
  price: number;
}

export interface PriceOffer {
  id: string;
  gymId: string;
  name: string;
  inclusions: string[];
  inclusionIcons: OfferPerkIcon[];
  paletteId: PriceOfferPaletteId;
  // YYYY-MM-DD in the gym's timezone, both days included.
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: PriceOfferStatus;
  items: PriceOfferItem[];
  createdAt: string;
  updatedAt: string;
}

// An optional package available for a plan today, bought separately from its regular price.
export interface PlanOffer {
  id: string;
  name: string;
  inclusions: string[];
  inclusionIcons: OfferPerkIcon[];
  paletteId: PriceOfferPaletteId;
  price: number;
  startDate: string;
  endDate: string;
}
