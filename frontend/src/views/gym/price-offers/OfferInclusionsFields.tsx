import React from 'react';
import type { FieldErrors } from 'react-hook-form';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/i18n';
import type { OfferPerkIcon } from '@gym/shared/types';
import { OFFER_PERK_ICON_IDS } from '@gym/shared/validation/price-offers';
import type { PriceOfferFormValues } from '@gym/shared/validation/price-offers';

interface OfferInclusionsFieldsProps {
  inclusions: string[];
  inclusionIcons: OfferPerkIcon[];
  errors: FieldErrors<PriceOfferFormValues>['inclusions'];
  iconErrors: FieldErrors<PriceOfferFormValues>['inclusionIcons'];
  onChange: (inclusions: string[], icons: OfferPerkIcon[]) => void;
}

const iconLabels = (): Record<OfferPerkIcon, string> => ({
  badge: t('General'),
  drink: t('Drinks'),
  dumbbell: t('Training'),
  key: t('Locker'),
  sun: t('Wellness'),
  bag: t('Products'),
  clock: t('Time'),
  check: t('Included'),
});

export const OfferInclusionsFields: React.FC<OfferInclusionsFieldsProps> = ({
  inclusions,
  inclusionIcons,
  errors,
  iconErrors,
  onChange,
}) => {
  const labels = iconLabels();
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium text-bone/70">
        {t('Included in this offer')}
      </legend>
      {inclusions.map((inclusion, index) => (
        <FormField
          key={index}
          id={`offer-inclusion-${index}`}
          label={t('Included perk {{number}}', { number: index + 1 })}
          error={errors?.[index]?.message ?? iconErrors?.[index]?.message}
        >
          <div className="flex gap-2">
            <input
              id={`offer-inclusion-${index}`}
              className={fieldInputClass}
              maxLength={120}
              placeholder={t('e.g. Unlimited drinks')}
              value={inclusion}
              onChange={(event) => {
                const next = [...inclusions];
                next[index] = event.target.value;
                onChange(next, inclusionIcons);
              }}
            />
            <details className="relative shrink-0">
              <summary
                aria-label={t('Icon for perk {{number}}', {
                  number: index + 1,
                })}
                className="flex h-full cursor-pointer list-none items-center gap-1 rounded-lg border border-white/15 px-2 text-bone [&::-webkit-details-marker]:hidden"
              >
                <Icon
                  name={inclusionIcons[index] ?? 'badge'}
                  className="h-5 w-5"
                />
                <Icon name="chevron" className="h-3 w-3 rotate-90" />
              </summary>
              <div className="absolute right-0 z-30 mt-1 grid min-w-40 gap-1 rounded-lg border border-white/15 bg-panel p-1 shadow-xl">
                {OFFER_PERK_ICON_IDS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={(event) => {
                      const next = [...inclusionIcons];
                      next[index] = icon;
                      onChange(inclusions, next);
                      event.currentTarget
                        .closest('details')
                        ?.removeAttribute('open');
                    }}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-bone hover:bg-white/10"
                  >
                    <Icon name={icon} className="h-5 w-5" />
                    {labels[icon]}
                  </button>
                ))}
              </div>
            </details>
            <Button
              size="sm"
              variant="ghost"
              icon="trash"
              aria-label={t('Remove included perk')}
              onClick={() =>
                onChange(
                  inclusions.filter((_, current) => current !== index),
                  inclusionIcons.filter((_, current) => current !== index)
                )
              }
            />
          </div>
        </FormField>
      ))}
      {errors?.message ? (
        <p className="text-xs text-danger">{t(errors.message)}</p>
      ) : null}
      {iconErrors?.message ? (
        <p className="text-xs text-danger">{t(iconErrors.message)}</p>
      ) : null}
      {inclusions.length < 12 ? (
        <Button
          variant="secondary"
          icon="plus"
          onClick={() =>
            onChange([...inclusions, ''], [...inclusionIcons, 'badge'])
          }
        >
          {t('Add included perk')}
        </Button>
      ) : null}
    </fieldset>
  );
};
