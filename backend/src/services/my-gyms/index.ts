import type { PrismaClient } from '@prisma/client';
import { ConflictError, NotFoundError, isUniqueViolation } from '@/errors';
import type { MemberContext } from '@/tenant/context';
import { formatDateOnly, todayUtc } from '@/utils/dates';
import type {
  ExploreGyms,
  MyGym,
  MyGymMembership,
  MyGyms,
} from '@gym/shared/types';
import type {
  ExploreGymsQuery,
  MyGymRankValues,
  MyGymSwitchValues,
} from '@gym/shared/validation/my-gyms';

// Explicit exception to "services use ctx.db": a member's gyms span several tenants, so there is no
// single gym to scope to. Every read and write is tied to the signed-in user's own client rows.
type Db = Pick<PrismaClient, 'client' | 'membership' | 'user'>;

const GYM_FIELDS = {
  name: true,
  location: true,
  country: true,
  logoUrl: true,
} as const;

// Only gyms the member can actually enter: an active gym where their profile is active too.
const ownClients = (db: Pick<PrismaClient, 'client'>, userId: string) =>
  db.client.findMany({
    where: { userId, isActive: true, gym: { isActive: true } },
    select: {
      id: true,
      gymId: true,
      priority: true,
      createdAt: true,
      gym: { select: GYM_FIELDS },
    },
  });

type OwnClient = Awaited<ReturnType<typeof ownClients>>[number];

// The member's order first; gyms they have not ranked yet follow, oldest first.
const byRank = (a: OwnClient, b: OwnClient): number => {
  if (a.priority !== b.priority) {
    if (a.priority === null) return 1;
    if (b.priority === null) return -1;
    return a.priority - b.priority;
  }
  return a.createdAt.getTime() - b.createdAt.getTime();
};

// The running membership of each client, else the next queued one. Gym-wide: locations never matter.
const currentMemberships = async (
  db: Pick<PrismaClient, 'membership'>,
  clientIds: string[]
): Promise<Map<string, MyGymMembership>> => {
  const today = todayUtc();
  const rows = await db.membership.findMany({
    where: {
      clientId: { in: clientIds },
      status: 'active',
      endDate: { gte: today },
    },
    orderBy: { startDate: 'asc' },
    select: { clientId: true, planName: true, startDate: true, endDate: true },
  });
  const byClient = new Map<string, MyGymMembership>();
  for (const row of rows) {
    // Ordered by start, so the first one is the running membership when there is one.
    if (!byClient.has(row.clientId)) {
      byClient.set(row.clientId, {
        planName: row.planName,
        status: row.startDate > today ? 'upcoming' : 'active',
        startDate: formatDateOnly(row.startDate),
        endDate: formatDateOnly(row.endDate),
      });
    }
  }
  return byClient;
};

const build = async (
  db: Db,
  userId: string,
  currentGymId: string | null
): Promise<MyGyms> => {
  const rows = (await ownClients(db, userId)).sort(byRank);
  const memberships = await currentMemberships(
    db,
    rows.map((row) => row.id)
  );
  const gyms: MyGym[] = rows.map((row, index) => ({
    gymId: row.gymId,
    name: row.gym.name,
    location: row.gym.location,
    country: row.gym.country,
    logoUrl: row.gym.logoUrl,
    rank: index + 1,
    isCurrent: row.gymId === currentGymId,
    membership: memberships.get(row.id) ?? null,
  }));
  return {
    gyms,
    needsPrimary: rows.length > 1 && !rows.some((row) => row.priority === 1),
  };
};

const notAMember = (): NotFoundError =>
  new NotFoundError('You are not a member of that gym.');

export const myGymService = {
  list: (ctx: MemberContext): Promise<MyGyms> =>
    build(ctx.db, ctx.user.id, ctx.user.gymId),

  async explore(
    ctx: MemberContext,
    { city: requestedCity, cursor, limit = 20 }: ExploreGymsQuery = {}
  ): Promise<ExploreGyms> {
    const user = await ctx.db.user.findUniqueOrThrow({
      where: { id: ctx.user.id },
      select: {
        country: true,
        gym: { select: { country: true, location: true } },
      },
    });
    const country = user.country ?? user.gym?.country;
    if (!country) {
      throw new ConflictError('Choose a gym before exploring others.');
    }
    const city =
      requestedCity === 'all'
        ? null
        : (requestedCity ?? user.gym?.location.trim() ?? null);
    const availableCities = await ctx.db.gym.findMany({
      where: { country, isActive: true, location: { not: '' } },
      select: { location: true },
      distinct: ['location'],
    });
    const cities = [
      ...new Map(
        availableCities
          .map(({ location }) => location.trim())
          .filter(Boolean)
          .map((location) => [location.toLocaleLowerCase(), location])
      ).values(),
    ].sort((a, b) => a.localeCompare(b));
    const rows = await ctx.db.gym.findMany({
      where: {
        country,
        ...(city ? { location: { equals: city, mode: 'insensitive' } } : {}),
        isActive: true,
        clients: { none: { userId: ctx.user.id } },
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      select: {
        id: true,
        name: true,
        location: true,
        country: true,
        currency: true,
        address: true,
        contactEmail: true,
        contactPhone: true,
        businessHours: true,
        opensAt: true,
        closesAt: true,
        logoUrl: true,
      },
    });
    const gyms = rows.slice(0, limit);
    return {
      country,
      city: city || null,
      cities,
      gyms,
      nextCursor: rows.length > limit ? gyms[gyms.length - 1].id : null,
    };
  },

  async join(
    ctx: MemberContext,
    { gymId }: MyGymSwitchValues
  ): Promise<MyGyms> {
    try {
      await ctx.db.$transaction(async (tx) => {
        const user = await tx.user.findUniqueOrThrow({
          where: { id: ctx.user.id },
        });
        const country =
          user.country ??
          (user.gymId
            ? (
                await tx.gym.findUnique({
                  where: { id: user.gymId },
                  select: { country: true },
                })
              )?.country
            : null);
        if (!country)
          throw new ConflictError('Choose a gym before exploring others.');
        const gym = await tx.gym.findFirst({
          where: { id: gymId, country, isActive: true },
          select: { id: true },
        });
        if (!gym) throw new NotFoundError('Gym not found in your country.');

        const existing = await tx.client.findUnique({
          where: { gymId_email: { gymId, email: user.email } },
        });
        if (existing) {
          if (existing.userId && existing.userId !== user.id) {
            throw new ConflictError(
              'A different account already belongs to this gym.'
            );
          }
          if (existing.userId === user.id)
            throw new ConflictError('You already belong to this gym.');
          await tx.client.update({
            where: { id: existing.id },
            data: {
              userId: user.id,
              isActive: true,
              gender: existing.gender ?? user.gender,
            },
          });
        } else {
          await tx.client.create({
            data: {
              gymId,
              userId: user.id,
              fullName: user.name,
              email: user.email,
              phone: user.phone,
              gender: user.gender,
            },
          });
        }
        await tx.user.update({ where: { id: user.id }, data: { gymId } });
      });
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ConflictError('You already belong to this gym.');
      throw error;
    }
    return build(ctx.db, ctx.user.id, gymId);
  },

  // Puts one gym at a position of the member's order and renumbers the rest, so the order is complete.
  async setRank(
    ctx: MemberContext,
    { gymId, rank }: MyGymRankValues
  ): Promise<MyGyms> {
    await ctx.db.$transaction(async (tx) => {
      const rows = (await ownClients(tx, ctx.user.id)).sort(byRank);
      const moving = rows.find((row) => row.gymId === gymId);
      if (!moving) throw notAMember();
      const ordered = rows.filter((row) => row !== moving);
      ordered.splice(Math.min(rank, rows.length) - 1, 0, moving);
      for (const [index, row] of ordered.entries()) {
        await tx.client.update({
          where: { id: row.id },
          data: { priority: index + 1 },
        });
      }
    });
    return build(ctx.db, ctx.user.id, ctx.user.gymId);
  },

  // The gym the app shows from now on (every device of the member, since the session reads it).
  async switchTo(
    ctx: MemberContext,
    { gymId }: MyGymSwitchValues
  ): Promise<MyGyms> {
    const own = await ownClients(ctx.db, ctx.user.id);
    if (!own.some((row) => row.gymId === gymId)) throw notAMember();
    await ctx.db.user.update({ where: { id: ctx.user.id }, data: { gymId } });
    return build(ctx.db, ctx.user.id, gymId);
  },

  // At sign-in a member lands in the primary gym they chose; without a choice nothing changes.
  async activatePrimary(db: Db, userId: string): Promise<void> {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true, gymId: true },
    });
    if (user?.role !== 'client') return;
    const primary = (await ownClients(db, userId)).find(
      (row) => row.priority === 1
    );
    if (primary && primary.gymId !== user.gymId) {
      await db.user.update({
        where: { id: userId },
        data: { gymId: primary.gymId },
      });
    }
  },
};
