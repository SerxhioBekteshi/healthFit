import { z } from 'zod';

const emptyOr = (pattern: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || pattern.test(value), message);

const isUrl = (value: string): boolean => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

const isTimezone = (value: string): boolean => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
};

const timeOfDay = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use the format HH:MM.');

export const COUNTRY_CODES = ['AL', 'GB', 'IT', 'DE', 'GR'] as const;

// The currency of a gym follows its country: lek in Albania, pound in the UK, euro elsewhere.
export const COUNTRY_CURRENCIES: Record<
  (typeof COUNTRY_CODES)[number],
  'ALL' | 'EUR' | 'GBP'
> = {
  AL: 'ALL',
  GB: 'GBP',
  IT: 'EUR',
  DE: 'EUR',
  GR: 'EUR',
};

// Timezone a gym starts with in each country.
export const COUNTRY_TIMEZONES: Record<(typeof COUNTRY_CODES)[number], string> =
  {
    AL: 'Europe/Tirane',
    GB: 'Europe/London',
    IT: 'Europe/Rome',
    DE: 'Europe/Berlin',
    GR: 'Europe/Athens',
  };

// Names the platform keeps for itself (its own pages, mail and DNS), so a gym cannot take them.
export const RESERVED_SUBDOMAINS: readonly string[] = [
  'admin',
  'api',
  'app',
  'assets',
  'billing',
  'blog',
  'cdn',
  'cname',
  'dashboard',
  'dev',
  'docs',
  'ftp',
  'healthfit',
  'help',
  'imap',
  'login',
  'mail',
  'owner',
  'platform',
  'pop',
  'smtp',
  'staging',
  'static',
  'status',
  'support',
  'test',
  'www',
];

// Empty means the gym has no subdomain. Otherwise a DNS label: 3 to 63 letters, digits or hyphens,
// starting and ending with a letter or digit.
export const subdomainSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || /^[a-z0-9-]+$/.test(value),
    'Subdomain can only contain lowercase letters, numbers, and hyphens.'
  )
  .refine(
    (value) =>
      value === '' || /^[a-z0-9]([a-z0-9-]{1,61})[a-z0-9]$/.test(value),
    'Use 3 to 63 characters, starting and ending with a letter or number.'
  )
  .refine(
    (value) => !RESERVED_SUBDOMAINS.includes(value),
    'This subdomain is reserved.'
  );

// Empty means the gym uses only its address on the platform.
export const customDomainSchema = emptyOr(
  /^([a-z0-9-]+\.)+[a-z]{2,}$/i,
  'Enter a valid domain (e.g. yourgym.com).'
);

// The own domain a gym gets with the add-on is never typed in: it is built from the gym's name,
// like healthfit.alphagym.com. Empty when the name has no letters or numbers to build it from.
export const ownDomainFor = (gymName: string): string => {
  const label = gymName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 50);
  return label ? `healthfit.${label}.com` : '';
};

export const gymFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Gym name is required.'),
    location: z.string().trim().min(1, 'Location is required.'),
    country: z.enum(COUNTRY_CODES, { error: 'Choose the country.' }),
    businessHours: z.string().trim().min(1, 'Business hours are required.'),
    opensAt: timeOfDay,
    closesAt: timeOfDay,
    timezone: z.string().refine(isTimezone, 'Enter a valid timezone.'),
    logoUrl: z
      .string()
      .trim()
      .refine((value) => value === '' || isUrl(value), 'Enter a valid URL.'),
    address: z.string().trim(),
    contactEmail: emptyOr(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email.'),
    contactPhone: z.string().trim(),
    subdomain: subdomainSchema,
    customDomain: customDomainSchema,
  })
  .refine((gym) => gym.opensAt < gym.closesAt, {
    message: 'Closing time must be after opening time.',
    path: ['closesAt'],
  });

export type GymFormValues = z.infer<typeof gymFormSchema>;

export const gymStatusSchema = z.object({ isActive: z.boolean() });

export const gymBrandingQuerySchema = z.object({
  host: z.string().trim().min(1).max(253),
});
