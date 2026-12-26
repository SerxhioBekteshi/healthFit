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
  'silver',
  'gold',
  'ruby',
  'emerald',
  'sapphire',
  'amethyst',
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
  silver: {
    dark: {
      background: '#1B2530',
      surface: '#2B3742',
      accent: '#D8E0E6',
      text: '#F5F7F9',
      muted: '#B4C2CD',
      border: '#8597A5',
    },
    light: {
      background: '#F2F5F7',
      surface: '#FFFFFF',
      accent: '#344755',
      text: '#1B2530',
      muted: '#516473',
      border: '#AABAC5',
    },
  },
  gold: {
    dark: {
      background: '#2B210D',
      surface: '#3B2F17',
      accent: '#F0CD74',
      text: '#FFF8EB',
      muted: '#D6C69E',
      border: '#A88B4E',
    },
    light: {
      background: '#FFF8E9',
      surface: '#FFFFFF',
      accent: '#76520F',
      text: '#34270D',
      muted: '#715D37',
      border: '#C4A968',
    },
  },
  ruby: {
    dark: {
      background: '#2C141B',
      surface: '#40212B',
      accent: '#F1A5B5',
      text: '#FFF3F5',
      muted: '#D9B6BF',
      border: '#A56577',
    },
    light: {
      background: '#FFF1F4',
      surface: '#FFFFFF',
      accent: '#922945',
      text: '#3D1924',
      muted: '#75505B',
      border: '#C995A3',
    },
  },
  emerald: {
    dark: {
      background: '#10281D',
      surface: '#20392A',
      accent: '#9CE3BA',
      text: '#F0FAF3',
      muted: '#BAD4C2',
      border: '#6C9E7F',
    },
    light: {
      background: '#EEF8F1',
      surface: '#FFFFFF',
      accent: '#176341',
      text: '#173B29',
      muted: '#4C6A57',
      border: '#97BEA3',
    },
  },
  sapphire: {
    dark: {
      background: '#122541',
      surface: '#203652',
      accent: '#A9C7F7',
      text: '#F1F6FF',
      muted: '#B5C9E3',
      border: '#708DB6',
    },
    light: {
      background: '#EDF3FE',
      surface: '#FFFFFF',
      accent: '#24508C',
      text: '#1A3153',
      muted: '#506781',
      border: '#9CB4DA',
    },
  },
  amethyst: {
    dark: {
      background: '#271B38',
      surface: '#382749',
      accent: '#D5B5F5',
      text: '#FBF5FF',
      muted: '#D2BEE3',
      border: '#9275AB',
    },
    light: {
      background: '#F7F1FD',
      surface: '#FFFFFF',
      accent: '#68438C',
      text: '#322044',
      muted: '#6C557E',
      border: '#BBA4D0',
    },
  },
};
