import React, { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useGymTheme } from '@/hooks/gym-themes';
import { t } from '@/i18n';
import { gymThemeLabels } from '@/utils/constants/labels';
import { ThemePreview } from '@/views/gym/settings/ThemePreview';
import type { GymThemeId } from '@gym/shared/types';
import { GYM_PALETTES, GYM_THEME_IDS } from '@gym/shared/validation/gym-themes';

// Pick the colours of the gym's app, for the gym's team and its members (web and mobile). Every
// combination can be tried here; saving needs the own-domain add-on.
export const AppearanceCard: React.FC = () => {
  const { settings, isLoading, error, updateTheme } = useGymTheme();
  const [chosen, setChosen] = useState<GymThemeId>(settings.themeId);

  useEffect(() => setChosen(settings.themeId), [settings.themeId]);

  return (
    <Card className="lg:col-span-2">
      <h2 className="font-semibold text-bone">{t('Colours')}</h2>
      <p className="mt-1 text-sm text-bone/55">
        {t(
          'Choose the colours of your gym’s app for your team and your members, on the web and on the phone. Dark and light theme both stay, with your colours.'
        )}
      </p>

      {error ? <Alert className="mt-4">{error.message}</Alert> : null}
      {isLoading ? <Skeleton className="mt-4 h-48" /> : null}

      {!isLoading && !error ? (
        <>
          {!settings.available ? (
            <Alert tone="info" className="mt-4">
              {t(
                'Your own colours come with your own domain. Try the combinations below; to save one, ask the platform to add the custom domain add-on to your plan.'
              )}
            </Alert>
          ) : null}

          <ul
            role="radiogroup"
            aria-label={t('Colour combinations')}
            className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {GYM_THEME_IDS.map((id) => {
              const palette = GYM_PALETTES[id];
              const selected = id === chosen;
              return (
                <li key={id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setChosen(id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      selected
                        ? 'border-signal bg-signal/10'
                        : 'border-white/10 hover:border-bone/30'
                    }`}
                  >
                    <span className="flex h-7 overflow-hidden rounded-lg">
                      {[
                        palette.dark.background,
                        palette.dark.panel,
                        palette.dark.accent,
                        palette.light.accent,
                        palette.light.background,
                      ].map((color, index) => (
                        <span
                          key={index}
                          className="flex-1"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </span>
                    <span className="mt-2 block text-sm font-medium text-bone">
                      {gymThemeLabels[id]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <ThemePreview themeId={chosen} side="dark" />
            <ThemePreview themeId={chosen} side="light" />
          </div>

          {updateTheme.error ? (
            <Alert className="mt-5">{updateTheme.error.message}</Alert>
          ) : null}

          <div className="mt-6 flex justify-end">
            <Button
              loading={updateTheme.isPending}
              disabled={!settings.available || chosen === settings.themeId}
              onClick={() => updateTheme.mutate({ themeId: chosen })}
            >
              {t('Save')}
            </Button>
          </div>
        </>
      ) : null}
    </Card>
  );
};
