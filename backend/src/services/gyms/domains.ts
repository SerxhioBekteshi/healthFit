import { randomBytes } from 'node:crypto';
import { resolveTxt } from 'node:dns/promises';
import type { Gym as GymRow, Prisma } from '@prisma/client';
import { env } from '@/config/env';
import { ValidationError } from '@/errors';
import type { CustomDomainDns, GymAddress } from '@gym/shared/types';

export type DnsTxtLookup = (name: string) => Promise<string[][]>;

const TXT_PREFIX = '_healthfit-verify';

export const dnsRecordsFor = (
  row: Pick<GymRow, 'customDomain' | 'customDomainToken'>
): CustomDomainDns | null =>
  row.customDomain && row.customDomainToken
    ? {
        txtName: `${TXT_PREFIX}.${row.customDomain}`,
        txtValue: `healthfit-verify=${row.customDomainToken}`,
        cnameTarget: env.customDomainTarget,
      }
    : null;

// The address a gym is reached at: its verified own domain, else its subdomain on the platform domain.
export const hostOf = (
  row: Pick<GymRow, 'subdomain' | 'customDomain' | 'customDomainStatus'>
): string => {
  if (row.customDomain && row.customDomainStatus === 'verified') {
    return row.customDomain;
  }
  return row.subdomain ? `${row.subdomain}.${env.platformDomain}` : '';
};

const isOnPlatformDomain = (domain: string): boolean =>
  domain === env.platformDomain || domain.endsWith(`.${env.platformDomain}`);

export const addressOf = (
  row: Pick<
    GymRow,
    'subdomain' | 'customDomain' | 'customDomainStatus' | 'customDomainToken'
  >,
  customDomainAddon: boolean
): GymAddress => ({
  platformDomain: env.platformDomain,
  customDomainTarget: env.customDomainTarget,
  subdomain: row.subdomain ?? '',
  customDomain: row.customDomain ?? '',
  host: hostOf(row),
  customDomainStatus: row.customDomainStatus,
  customDomainAddon,
  customDomainDns: dnsRecordsFor(row),
});

export const assertOwnDomain = (domain: string): void => {
  if (isOnPlatformDomain(domain)) {
    throw new ValidationError(
      'Use the subdomain field for addresses on the platform domain.'
    );
  }
};

// What changes when a gym's custom domain is set, replaced or cleared. A new domain starts pending
// and needs the add-on (a subscription with a custom domain price).
export const customDomainChange = async (
  db: Pick<Prisma.TransactionClient, 'gymSubscription'>,
  gym: { id: string; customDomain: string | null } | null,
  customDomain: string
): Promise<Prisma.GymUpdateInput> => {
  if (customDomain === (gym?.customDomain ?? '')) {
    return {};
  }
  if (!customDomain) {
    return {
      customDomainStatus: 'none',
      customDomainToken: null,
      customDomainVerifiedAt: null,
    };
  }
  assertOwnDomain(customDomain);
  const subscription = gym
    ? await db.gymSubscription.findFirst({
        where: { gymId: gym.id },
        select: { customDomainPrice: true },
      })
    : null;
  if (subscription?.customDomainPrice == null) {
    throw new ValidationError(
      "Add the custom domain add-on to the gym's subscription first."
    );
  }
  return {
    customDomainStatus: 'pending',
    customDomainToken: randomBytes(16).toString('hex'),
    customDomainVerifiedAt: null,
  };
};

const lookupTxt: DnsTxtLookup = async (name) => {
  try {
    return await resolveTxt(name);
  } catch {
    // No record (or no such domain) yet.
    return [];
  }
};

// True when the gym's TXT record is published; a long value may be split in chunks by the DNS host.
export const hasVerificationRecord = async (
  row: Pick<GymRow, 'customDomain' | 'customDomainToken'>,
  lookup: DnsTxtLookup = lookupTxt
): Promise<boolean> => {
  const records = dnsRecordsFor(row);
  if (!records) {
    return false;
  }
  const found = await lookup(records.txtName);
  return found.some((chunks) => chunks.join('') === records.txtValue);
};
