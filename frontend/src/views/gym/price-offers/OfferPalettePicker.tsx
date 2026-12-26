import React from 'react';
import { t } from '@/i18n';
import type { PriceOfferPaletteId } from '@gym/shared/types';
import {
  OFFER_PALETTES,
  OFFER_PALETTE_IDS,
} from '@gym/shared/validation/price-offers';

interface OfferPalettePickerProps {
  available: boolean;
  value: PriceOfferPaletteId;
  onChange: (value: PriceOfferPaletteId) => void;
}

export const OfferPalettePicker: React.FC<OfferPalettePickerProps> = ({
  available,
  value,
  onChange,
}) => {
  if (!available) return null;
  const labels: Record<PriceOfferPaletteId, string> = {
    silver_gold: t('Silver & Gold'),
    emerald_champagne: t('Emerald & Champagne'),
    sapphire_copper: t('Sapphire & Copper'),
    silver: t('Silver'),
    gold: t('Gold'),
    ruby: t('Ruby'),
    emerald: t('Emerald'),
    sapphire: t('Sapphire'),
    amethyst: t('Amethyst'),
  };

  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium text-bone/70">
        {t('Offer colours')}
      </legend>
      <div
        className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4"
        role="radiogroup"
        aria-label={t('Offer colours')}
      >
        {OFFER_PALETTE_IDS.map((id) => {
          const palette = OFFER_PALETTES[id];
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={value === id}
              onClick={() => onChange(id)}
              className={`rounded-xl border p-2 text-left text-sm text-bone ${
                value === id ? 'border-signal' : 'border-white/15'
              }`}
            >
              <span className="mb-2 flex h-7 overflow-hidden rounded-md">
                <span
                  className="flex-[2]"
                  style={{ backgroundColor: palette.dark.background }}
                />
                <span
                  className="flex-1"
                  style={{ backgroundColor: palette.dark.border }}
                />
                <span
                  className="flex-1"
                  style={{ backgroundColor: palette.dark.accent }}
                />
              </span>
              {labels[id]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
