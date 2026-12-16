import { t } from '@/i18n';

// A limit box left empty means "no limit".
export const optionalNumber = (value: unknown): number | null =>
  value === '' || value === null || value === undefined ? null : Number(value);

export const limitText = (limit: number | null): string =>
  limit === null ? t('Unlimited') : String(limit);

// For the pages that stay English only (landing page and sign-up form).
export const englishLimit = (
  limit: number | null,
  singular: string,
  plural: string
): string =>
  limit === null
    ? `Unlimited ${plural}`
    : `Up to ${limit} ${limit === 1 ? singular : plural}`;
