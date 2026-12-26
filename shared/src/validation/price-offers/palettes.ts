import type { PriceOfferPaletteId } from '../../types/price-offers';

interface OfferPaletteMode {
  background: string;
  surface: string;
  accent: string;
  text: string;
  muted: string;
  border: string;
}

interface OfferPalette {
  dark: OfferPaletteMode;
  light: OfferPaletteMode;
}

export const OFFER_PALETTE_IDS = [
  'silver_gold',
  'emerald_champagne',
  'sapphire_copper',
] as const satisfies readonly PriceOfferPaletteId[];

export const OFFER_PALETTES: Record<PriceOfferPaletteId, OfferPalette> = {
  silver_gold: {
    dark: {
      background: '#252B33',
      surface: '#353D46',
      accent: '#E5C878',
      text: '#F5F5F0',
      muted: '#C4CCD3',
      border: '#9DAAB5',
    },
    light: {
      background: '#F1F3F4',
      surface: '#FFFFFF',
      accent: '#805B13',
      text: '#252B33',
      muted: '#56616B',
      border: '#AAB6BE',
    },
  },
  emerald_champagne: {
    dark: {
      background: '#142820',
      surface: '#20392F',
      accent: '#9ADBC1',
      text: '#F1F7F1',
      muted: '#C0D8CB',
      border: '#C9B983',
    },
    light: {
      background: '#EEF5EF',
      surface: '#FFFFFF',
      accent: '#176B4E',
      text: '#183629',
      muted: '#4C6659',
      border: '#A29363',
    },
  },
  sapphire_copper: {
    dark: {
      background: '#18263D',
      surface: '#263B56',
      accent: '#F0B386',
      text: '#F2F6FD',
      muted: '#C5D4E9',
      border: '#8EAED7',
    },
    light: {
      background: '#EDF2F9',
      surface: '#FFFFFF',
      accent: '#924B20',
      text: '#1D304B',
      muted: '#506781',
      border: '#89A8CE',
    },
  },
};
