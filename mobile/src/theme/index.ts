import { useMemo } from 'react';
import {
  darkColors,
  lightColors,
  radius,
  spacing,
  typography,
  type Colors,
} from './tokens';
import { useGymThemeId } from './gym-palette';
import { useThemePreference } from './preference';
import type { GymThemeId } from '@gym/shared/types';
import {
  GYM_PALETTES,
  onAccentFor,
  tintedSurface,
} from '@gym/shared/validation/gym-themes';

export interface Theme {
  colors: Colors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  isDark: boolean;
}

// The base colours with the gym's palette on top: page, cards and accent change, text and status
// colours stay.
const paletteColors = (
  base: Colors,
  themeId: GymThemeId,
  isDark: boolean
): Colors => {
  if (themeId === 'default') return base;
  const mode = GYM_PALETTES[themeId][isDark ? 'dark' : 'light'];
  return {
    ...base,
    background: mode.background,
    surface: mode.surface,
    surfaceMuted: mode.panel,
    accent: mode.accent,
    onAccent: onAccentFor(mode.accent),
    accentSoft: tintedSurface(mode.accent, mode.surface),
  };
};

// Follows the member's choice (light, dark or the phone's own setting) and the gym's colours.
export const useTheme = (): Theme => {
  const { isDark } = useThemePreference();
  const themeId = useGymThemeId();
  return useMemo(
    () => ({
      colors: paletteColors(isDark ? darkColors : lightColors, themeId, isDark),
      spacing,
      radius,
      typography,
      isDark,
    }),
    [isDark, themeId]
  );
};

// Styles that depend on the theme. Pass a module-level factory so it is only rebuilt when the theme changes:
//   const createStyles = (theme: Theme) => StyleSheet.create({ ... });
//   const styles = useThemedStyles(createStyles);
export const useThemedStyles = <T>(factory: (theme: Theme) => T): T => {
  const theme = useTheme();
  return useMemo(() => factory(theme), [factory, theme]);
};

export type { Colors } from './tokens';
export type { TextVariant } from './tokens';
