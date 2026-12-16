import React from 'react';
import {
  GYM_PALETTES,
  hexToChannels,
  type GymThemeMode,
} from '@gym/shared/validation/gym-themes';
import type { GymThemeId } from '@gym/shared/types';

// The text colours stay the app's own; a palette only changes backgrounds and the accent.
const BONE = { dark: '221 225 232', light: '36 42 52' } as const;

const modeVariables = (
  mode: GymThemeMode,
  side: 'dark' | 'light'
): Record<string, string> => ({
  '--c-ink': hexToChannels(mode.background),
  '--c-graphite': hexToChannels(mode.surface),
  '--c-panel': hexToChannels(mode.panel),
  '--c-signal': hexToChannels(mode.accent),
  '--c-bone': BONE[side],
  '--c-white': side === 'dark' ? '255 255 255' : BONE.light,
  '--glow': `rgb(${hexToChannels(mode.accent)} / ${side === 'dark' ? 0.06 : 0.07})`,
});

// Inline variables for a preview box that shows one side of a palette whatever the app's own theme is.
export const previewStyle = (
  themeId: GymThemeId,
  side: 'dark' | 'light'
): React.CSSProperties =>
  modeVariables(GYM_PALETTES[themeId][side], side) as React.CSSProperties;

const block = (selector: string, variables: Record<string, string>): string =>
  `${selector}{${Object.entries(variables)
    .map(([name, value]) => `${name}:${value}`)
    .join(';')}}`;

// Repaints the signed-in app with the gym's colours. The default look needs nothing.
export const GymThemeStyle: React.FC<{ themeId: GymThemeId }> = ({
  themeId,
}) => {
  if (themeId === 'default') {
    return null;
  }
  const palette = GYM_PALETTES[themeId];
  return (
    <style>
      {block('html .app-shell', modeVariables(palette.dark, 'dark'))}
      {block(
        "html[data-theme='light'] .app-shell",
        modeVariables(palette.light, 'light')
      )}
    </style>
  );
};
