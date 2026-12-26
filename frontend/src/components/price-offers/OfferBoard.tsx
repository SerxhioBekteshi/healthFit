import React from 'react';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/i18n';
import { useTheme } from '@/hooks/theme';
import { formatDay, formatMoney } from '@/utils/format';
import type { OfferPerkIcon, PriceOfferPaletteId } from '@gym/shared/types';
import { OFFER_PALETTES } from '@gym/shared/validation/price-offers';

export interface OfferBoardItem {
  id: string;
  label: string;
  regularPrice: number;
  price: number;
  onSelect?: () => void;
}

interface OfferBoardProps {
  name: string;
  startDate: string;
  endDate: string;
  items: OfferBoardItem[];
  inclusions: string[];
  inclusionIcons: OfferPerkIcon[];
  paletteId: PriceOfferPaletteId;
  status?: string;
  statusTone?: BadgeTone;
  actions?: React.ReactNode;
  disabled?: boolean;
}

export const OfferBoard: React.FC<OfferBoardProps> = ({
  name,
  startDate,
  endDate,
  items,
  inclusions,
  inclusionIcons,
  paletteId,
  status,
  statusTone = 'neutral',
  actions,
  disabled = false,
}) => {
  const { theme } = useTheme();
  const palette = OFFER_PALETTES[paletteId][theme];
  const colors = {
    '--offer-bg': palette.background,
    '--offer-surface': palette.surface,
    '--offer-accent': palette.accent,
    '--offer-text': palette.text,
    '--offer-muted': palette.muted,
    '--offer-border': palette.border,
  } as React.CSSProperties;
  const singleAction = items.length === 1 ? items[0].onSelect : undefined;
  return (
    <article
      style={colors}
      className="relative isolate overflow-hidden rounded-2xl border border-[var(--offer-border)] bg-[var(--offer-bg)] shadow-[0_16px_40px_var(--shadow)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[var(--offer-accent)] opacity-10 blur-3xl"
      />
      <div className="relative border-b border-[var(--offer-border)] px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full border border-[var(--offer-border)] px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-[var(--offer-accent)]">
              {t('Special offer')}
            </span>
            <h3 className="mt-3 font-display text-3xl leading-tight text-[var(--offer-text)]">
              {name}
            </h3>
            <p className="mt-2 text-sm text-[var(--offer-muted)]">
              {t('Valid {{from}} to {{to}}', {
                from: formatDay(startDate),
                to: formatDay(endDate),
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {status ? <Badge tone={statusTone}>{status}</Badge> : null}
            {actions}
          </div>
        </div>
      </div>
      <div className="relative grid gap-2 p-3 sm:grid-cols-2 sm:p-4">
        {items.map((item) => {
          const content = (
            <>
              <span className="min-w-0 text-sm font-medium text-[var(--offer-text)]">
                {item.label}
              </span>
              <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap tabular-nums">
                {item.price < item.regularPrice ? (
                  <span className="text-xs text-[var(--offer-muted)] line-through">
                    {formatMoney(item.regularPrice)}
                  </span>
                ) : (
                  <span className="text-xs text-[var(--offer-muted)]">
                    {t('Base {{price}}', {
                      price: formatMoney(item.regularPrice),
                    })}
                  </span>
                )}
                <span className="font-display text-lg text-[var(--offer-accent)]">
                  {formatMoney(item.price)}
                </span>
              </span>
            </>
          );
          const classes =
            'flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-[var(--offer-border)] bg-[var(--offer-surface)] px-4 py-3 text-left';
          return item.onSelect && !singleAction ? (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={item.onSelect}
              aria-label={t('Subscribe: {{plan}}, {{price}}', {
                plan: item.label,
                price: formatMoney(item.price),
              })}
              className={`${classes} w-full transition-colors hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--offer-accent)] disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {content}
            </button>
          ) : (
            <div key={item.id} className={classes}>
              {content}
            </div>
          );
        })}
      </div>
      {inclusions.length > 0 ? (
        <div className="relative border-t border-[var(--offer-border)] px-5 py-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--offer-accent)]">
            {t('Included in this offer')}
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {inclusions.map((inclusion, index) => (
              <li
                key={index}
                className="flex gap-2 text-sm text-[var(--offer-text)]"
              >
                <span
                  aria-hidden
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[var(--offer-border)] text-[var(--offer-accent)]"
                >
                  <Icon
                    name={inclusionIcons[index] ?? 'badge'}
                    className="h-3.5 w-3.5"
                  />
                </span>
                {inclusion}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {singleAction ? (
        <div className="relative border-t border-[var(--offer-border)] px-5 py-4 sm:px-6">
          <button
            type="button"
            disabled={disabled}
            onClick={singleAction}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--offer-accent)] px-4 py-3 font-semibold text-[var(--offer-bg)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--offer-accent)] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('Choose {{name}}', { name })}
            <Icon name="arrow-right" className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </article>
  );
};
