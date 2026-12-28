import type { Gym as GymRow, Prisma } from '@prisma/client';
import { env } from '@/config/env';
import type {
  PlatformContext,
  PublicContext,
  TenantContext,
} from '@/tenant/context';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
  isUniqueViolation,
} from '@/errors';
import { classService } from '@/services/classes';
import { gymLocationService } from '@/services/gym-locations';
import { openingHoursService } from '@/services/opening-hours';
import { workoutProgramService } from '@/services/workout-programs';
import { normalizeHost, subdomainOf } from '@/utils/hosts';
import { retryOnConflict } from '@/utils/transactions';
import type {
  Gym,
  GymAddress,
  GymBranding,
  PlatformDomainSettings,
} from '@gym/shared/types';
import {
  COUNTRY_CURRENCIES,
  type GymFormValues,
} from '@gym/shared/validation/gyms';
import {
  addressOf,
  customDomainChange,
  dnsRecordsFor,
  hasVerificationRecord,
  hostOf,
  type DnsTxtLookup,
} from './domains';

type GymWithAdmins = GymRow & {
  users: { email: string }[];
  subscriptions: { customDomainPrice: Prisma.Decimal | null }[];
};

const withAdmins = {
  users: { where: { role: 'gym_admin' as const }, select: { email: true } },
  subscriptions: { select: { customDomainPrice: true }, take: 1 },
};

// Gyms that already hold prices or money; changing their country would change what the amounts mean.
const lockedGymIds = async (
  db: PlatformContext['db'],
  gymIds: string[]
): Promise<Set<string>> => {
  const args = {
    where: { gymId: { in: gymIds } },
    select: { gymId: true },
    distinct: ['gymId' as const],
  };
  const found = await Promise.all([
    db.membershipPlan.findMany(args),
    db.product.findMany(args),
    db.membership.findMany(args),
    db.balanceTransaction.findMany(args),
    db.productSale.findMany(args),
    db.gymSubscription.findMany(args),
    db.gymSubscriptionPayment.findMany(args),
  ]);
  return new Set(found.flat().map((row) => row.gymId));
};

const toDto = (row: GymWithAdmins, locked: boolean): Gym => ({
  id: row.id,
  name: row.name,
  location: row.location,
  country: row.country,
  currency: row.currency,
  countryLocked: locked,
  businessHours: row.businessHours,
  opensAt: row.opensAt,
  closesAt: row.closesAt,
  timezone: row.timezone,
  adminEmails: row.users.map((user) => user.email),
  isActive: row.isActive,
  logoUrl: row.logoUrl,
  address: row.address,
  contactEmail: row.contactEmail,
  contactPhone: row.contactPhone,
  subdomain: row.subdomain ?? '',
  customDomain: row.customDomain ?? '',
  host: hostOf(row),
  customDomainStatus: row.customDomainStatus,
  customDomainAddon: row.subscriptions[0]?.customDomainPrice != null,
  customDomainDns: dnsRecordsFor(row),
  suspendedForNonPayment: row.suspendedAt !== null,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

// The custom domain is handled separately: it needs the add-on and its own verification.
const toData = ({ customDomain: _customDomain, ...input }: GymFormValues) => ({
  ...input,
  samePricesForGenders: true,
  sameLockersForGenders: true,
  // The currency always follows the country; it is never sent by the client.
  currency: COUNTRY_CURRENCIES[input.country],
  // Empty strings would collide on the unique index.
  subdomain: input.subdomain || null,
});

const rethrowConflict = (error: unknown): never => {
  if (isUniqueViolation(error)) {
    throw new ConflictError(
      'That subdomain or custom domain is already in use.'
    );
  }
  throw error;
};

const assertVerifiable = async (
  gym: GymRow,
  lookup?: DnsTxtLookup
): Promise<void> => {
  if (!gym.customDomain) {
    throw new ValidationError('This gym has no custom domain.');
  }
  if (!(await hasVerificationRecord(gym, lookup))) {
    throw new ValidationError(
      'We could not find the DNS record yet. Changes can take a few hours to appear; try again later.'
    );
  }
};

export const gymService = {
  domainSettings(): PlatformDomainSettings {
    return {
      platformDomain: env.platformDomain,
      customDomainTarget: env.customDomainTarget,
    };
  },

  async list(ctx: PlatformContext): Promise<Gym[]> {
    const rows = await ctx.db.gym.findMany({
      include: withAdmins,
      orderBy: { createdAt: 'desc' },
    });
    const locked = await lockedGymIds(
      ctx.db,
      rows.map((row) => row.id)
    );
    return rows.map((row) => toDto(row, locked.has(row.id)));
  },

  // A new gym starts with the default timetable, workout programs and one location. Runs inside the caller's transaction.
  async createWithin(
    tx: Prisma.TransactionClient,
    input: GymFormValues
  ): Promise<GymWithAdmins> {
    if (input.customDomain) {
      throw new ValidationError(
        "Add the custom domain add-on to the gym's subscription first."
      );
    }
    const created = await tx.gym.create({
      data: toData(input),
      include: withAdmins,
    });
    await workoutProgramService.createDefaults(tx, created.id);
    const locationId = await gymLocationService.createDefault(tx, created);
    await classService.createDefaults(tx, created.id, locationId, created);
    return created;
  },

  async create(ctx: PlatformContext, input: GymFormValues): Promise<Gym> {
    try {
      const row = await ctx.db.$transaction((tx) =>
        gymService.createWithin(tx, input)
      );
      return toDto(row, false);
    } catch (error) {
      return rethrowConflict(error);
    }
  },

  async update(
    ctx: PlatformContext,
    id: string,
    input: GymFormValues
  ): Promise<Gym> {
    const existing = await ctx.db.gym.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Gym not found.');
    }
    const locked = (await lockedGymIds(ctx.db, [id])).has(id);
    if (locked && input.country !== existing.country) {
      throw new ValidationError(
        'The country cannot be changed once the gym has prices or payments.'
      );
    }
    const domain = await customDomainChange(
      ctx.db,
      existing,
      input.customDomain.toLowerCase()
    );
    try {
      const row = await retryOnConflict(() =>
        ctx.db.$transaction(
          async (tx) => {
            if (
              input.opensAt !== existing.opensAt ||
              input.closesAt !== existing.closesAt
            ) {
              const locations = await tx.gymLocation.findMany({
                where: { gymId: id },
              });
              if (
                locations.some(
                  (location) =>
                    location.isActive && location.openingHours === null
                )
              ) {
                const activeClasses = await tx.gymClass.findMany({
                  where: { gymId: id, isActive: true },
                  select: { locationId: true, weekdays: true, startTime: true, endTime: true },
                });
                openingHoursService.assertClassesHosted(
                  locations,
                  input,
                  activeClasses
                );
              }
            }
            return tx.gym.update({
              where: { id },
              data: {
                ...toData(input),
                ...domain,
                customDomain: input.customDomain.toLowerCase() || null,
              },
              include: withAdmins,
            });
          },
          { isolationLevel: 'Serializable' }
        )
      );
      return toDto(row, locked);
    } catch (error) {
      return rethrowConflict(error);
    }
  },

  // Looks for the gym's TXT record; the domain only serves the gym once it is verified.
  async verifyCustomDomain(
    ctx: PlatformContext,
    id: string,
    lookup?: DnsTxtLookup
  ): Promise<Gym> {
    const existing = await ctx.db.gym.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Gym not found.');
    }
    await assertVerifiable(existing, lookup);
    const row = await ctx.db.gym.update({
      where: { id },
      data: {
        customDomainStatus: 'verified',
        customDomainVerifiedAt: new Date(),
      },
      include: withAdmins,
    });
    return toDto(row, (await lockedGymIds(ctx.db, [id])).has(id));
  },

  // The gym admin starts the same check for the gym's own domain once the DNS records are published.
  async verifyOwnDomain(
    ctx: TenantContext,
    lookup?: DnsTxtLookup
  ): Promise<GymAddress> {
    const existing = await ctx.db.gym.findFirstOrThrow();
    await assertVerifiable(existing, lookup);
    const row = await ctx.db.gym.update({
      where: { id: ctx.gymId },
      data: {
        customDomainStatus: 'verified',
        customDomainVerifiedAt: new Date(),
      },
    });
    return addressOf(row, true);
  },

  // Sets the domain a gym asked for while it is created together with its subscription.
  async setCustomDomainWithin(
    tx: Prisma.TransactionClient,
    gym: GymRow,
    customDomain: string
  ): Promise<void> {
    const domain = customDomain.toLowerCase();
    const change = await customDomainChange(tx, gym, domain);
    await tx.gym.update({
      where: { id: gym.id },
      data: { ...change, customDomain: domain || null },
    });
  },

  async setActive(
    ctx: PlatformContext,
    id: string,
    isActive: boolean
  ): Promise<Gym> {
    const existing = await ctx.db.gym.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Gym not found.');
    }
    const row = await ctx.db.gym.update({
      where: { id },
      // Opening a gym by hand ends a suspension for non-payment.
      data: { isActive, ...(isActive ? { suspendedAt: null } : {}) },
      include: withAdmins,
    });
    return toDto(row, (await lockedGymIds(ctx.db, [id])).has(id));
  },

  // Anonymous: lets the sign-in page look like the gym whose address the visitor opened.
  async brandingForHost(
    ctx: PublicContext,
    rawHost: string
  ): Promise<GymBranding | null> {
    const host = normalizeHost(rawHost);
    if (!host) {
      return null;
    }
    const subdomain = subdomainOf(host, env.platformDomain);
    const gym = await ctx.db.gym.findFirst({
      where: {
        isActive: true,
        OR: [
          ...(subdomain ? [{ subdomain }] : []),
          { customDomain: host, customDomainStatus: 'verified' as const },
        ],
      },
      select: { name: true, logoUrl: true, country: true },
    });
    return gym;
  },
};
