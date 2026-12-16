import { z } from 'zod';
import type { GymThemeId } from '../../types/gym-themes';

// One side (dark or light) of a palette. `background` is the page, `surface` the sidebar and
// cards, `panel` the raised blocks; `accent` is the brand colour for buttons, links and highlights.
export interface GymThemeMode {
  background: string;
  surface: string;
  panel: string;
  accent: string;
}

export interface GymPalette {
  id: GymThemeId;
  // English names; the apps translate them.
  name: string;
  dark: GymThemeMode;
  light: GymThemeMode;
}

export const GYM_THEME_IDS = [
  'default',
  'ocean',
  'sunset',
  'forest',
  'royal',
  'crimson',
  'gold',
  'mono',
] as const satisfies readonly GymThemeId[];

// The first one is the platform's own look and what a gym starts with.
export const GYM_PALETTES: Record<GymThemeId, GymPalette> = {
  default: {
    id: 'default',
    name: 'Default',
    dark: {
      background: '#14171C',
      surface: '#1B1F26',
      panel: '#1F232B',
      accent: '#7AB8AA',
    },
    light: {
      background: '#F4F6F8',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#2D7A6C',
    },
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    dark: {
      background: '#0F1720',
      surface: '#16212D',
      panel: '#1A2736',
      accent: '#6CB4EE',
    },
    light: {
      background: '#F2F7FB',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#1F6FB2',
    },
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    dark: {
      background: '#1C1512',
      surface: '#261C17',
      panel: '#2D221C',
      accent: '#F0A060',
    },
    light: {
      background: '#FBF6F1',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#B8561A',
    },
  },
  forest: {
    id: 'forest',
    name: 'Forest',
    dark: {
      background: '#121A15',
      surface: '#1A241D',
      panel: '#1F2B22',
      accent: '#7CCB8E',
    },
    light: {
      background: '#F2F7F3',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#2F7D46',
    },
  },
  royal: {
    id: 'royal',
    name: 'Royal',
    dark: {
      background: '#17141F',
      surface: '#201C2B',
      panel: '#261F33',
      accent: '#B39DF0',
    },
    light: {
      background: '#F6F3FB',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#6B46C1',
    },
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson',
    dark: {
      background: '#1C1316',
      surface: '#26191D',
      panel: '#2D1E23',
      accent: '#F08A98',
    },
    light: {
      background: '#FBF3F4',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#B83245',
    },
  },
  gold: {
    id: 'gold',
    name: 'Gold',
    dark: {
      background: '#1A1710',
      surface: '#231F15',
      panel: '#2A2519',
      accent: '#E6C25A',
    },
    light: {
      background: '#FAF7EE',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#946B00',
    },
  },
  mono: {
    id: 'mono',
    name: 'Monochrome',
    dark: {
      background: '#121212',
      surface: '#1A1A1A',
      panel: '#202020',
      accent: '#D0D0D0',
    },
    light: {
      background: '#F5F5F5',
      surface: '#FFFFFF',
      panel: '#FFFFFF',
      accent: '#333333',
    },
  },
};

export const gymThemeSchema = z.object({
  themeId: z.enum(GYM_THEME_IDS, { error: 'Choose a colour combination.' }),
});

export type GymThemeValues = z.infer<typeof gymThemeSchema>;

const channels = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

// "#7AB8AA" -> "122 184 170", the form the web app's colour variables use.
export const hexToChannels = (hex: string): string => channels(hex).join(' ');

// A readable text colour on top of the accent: dark text on a light accent and the other way round.
export const onAccentFor = (accent: string): string => {
  const [r, g, b] = channels(accent);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0E1014' : '#FFFFFF';
};

// The accent mixed into a surface, for tinted backgrounds (`share` is 0 to 1).
export const tintedSurface = (
  accent: string,
  surface: string,
  share = 0.16
): string => {
  const a = channels(accent);
  const s = channels(surface);
  const mixed = a.map((value, index) =>
    Math.round(value * share + s[index] * (1 - share))
  );
  const hex = mixed.map((value) => value.toString(16).padStart(2, '0'));
  return `#${hex.join('').toUpperCase()}`;
};
