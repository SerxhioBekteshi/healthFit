import React from 'react';
import { previewStyle } from '@/components/common/GymTheme';
import { t } from '@/i18n';
import type { GymThemeId } from '@gym/shared/types';

interface ThemePreviewProps {
  themeId: GymThemeId;
  side: 'dark' | 'light';
}

// A small mock of the signed-in app in one palette, drawn with its own colour variables so both
// the dark and the light side show at once, whatever the app is currently using.
export const ThemePreview: React.FC<ThemePreviewProps> = ({
  themeId,
  side,
}) => (
  <figure className="min-w-0">
    <div
      style={previewStyle(themeId, side)}
      className="flex h-44 overflow-hidden rounded-xl border border-bone/15 bg-ink text-bone"
    >
      <div className="w-1/4 space-y-2 border-r border-bone/10 bg-graphite p-2.5">
        <div className="h-2.5 w-3/4 rounded-full bg-signal" />
        <div className="h-2 w-full rounded-full bg-bone/15" />
        <div className="h-2 w-5/6 rounded-full bg-bone/15" />
        <div className="h-2 w-2/3 rounded-full bg-bone/15" />
      </div>
      <div className="min-w-0 flex-1 space-y-2.5 p-3">
        <div className="h-2.5 w-1/3 rounded-full bg-bone/70" />
        <div className="rounded-lg border border-bone/10 bg-panel p-2.5">
          <div className="h-2 w-1/2 rounded-full bg-bone/40" />
          <div className="mt-2 flex items-end gap-1.5">
            <div className="h-6 w-3 rounded-sm bg-signal/40" />
            <div className="h-10 w-3 rounded-sm bg-signal/70" />
            <div className="h-8 w-3 rounded-sm bg-signal/50" />
            <div className="h-12 w-3 rounded-sm bg-signal" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-signal px-2.5 py-1 text-[0.65rem] font-semibold text-ink">
            {t('Button')}
          </span>
          <span className="text-[0.65rem] font-medium text-signal">
            {t('Link')}
          </span>
        </div>
      </div>
    </div>
    <figcaption className="mt-1.5 text-xs text-bone/55">
      {side === 'dark' ? t('Dark theme') : t('Light theme')}
    </figcaption>
  </figure>
);
