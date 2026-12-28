import type { GymLocation as LocationRow, Prisma } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/errors';
import { assertLocationCapacity } from '@/services/gym-subscriptions/limits';
import { classService } from '@/services/classes';
import { openingHoursService } from '@/services/opening-hours';
import type { TenantContext } from '@/tenant/context';
import { retryOnConflict } from '@/utils/transactions';
import type { GymLocation } from '@gym/shared/types';
import type { GymLocationFormValues } from '@gym/shared/validation/gym-locations';

const toDto = (row: LocationRow): GymLocation => ({
  id: row.id,
  gymId: row.gymId,
  name: row.name,
  address: row.address,
  phone: row.phone,
  latitude: row.latitude,
  longitude: row.longitude,
  mapUrl: row.mapUrl,
  isActive: row.isActive,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

export const gymLocationService = {
  async resolveActive(ctx: TenantContext, requestedId?: string): Promise<LocationRow> {
    const active = await ctx.db.gymLocation.findMany({
      where: { isActive: true },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    if (requestedId !== undefined) {
      const location = active.find((item) => item.id === requestedId);
      if (!location) throw new ValidationError('Choose an active gym location.');
      return location;
    }
    if (active.length !== 1) {
      throw new ValidationError('Choose an active gym location.');
    }
    return active[0];
  },

  // Members only see the locations they can train at.
  async list(ctx: TenantContext): Promise<GymLocation[]> {
    const rows = await ctx.db.gymLocation.findMany({
      where: ctx.role === 'client' ? { isActive: true } : {},
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(toDto);
  },

  async create(
    ctx: TenantContext,
    input: GymLocationFormValues
  ): Promise<GymLocation> {
    await assertLocationCapacity(ctx.db);
    const gym = await ctx.db.gym.findFirst({ where: { id: ctx.gymId } });
    if (!gym) throw new NotFoundError('Gym not found.');
    const row = await ctx.db.$transaction(async (tx) => {
      const location = await tx.gymLocation.create({
        data: { gymId: ctx.gymId, ...input },
      });
      await classService.createDefaults(tx, ctx.gymId, location.id, gym);
      return location;
    });
    return toDto(row);
  },

  async update(
    ctx: TenantContext,
    id: string,
    input: GymLocationFormValues
  ): Promise<GymLocation> {
    const result = await ctx.db.gymLocation.updateMany({
      where: { id },
      data: input,
    });
    if (result.count === 0) {
      throw new NotFoundError('Location not found.');
    }
    const row = await ctx.db.gymLocation.findFirstOrThrow({ where: { id } });
    return toDto(row);
  },

  async setActive(
    ctx: TenantContext,
    id: string,
    isActive: boolean
  ): Promise<GymLocation> {
    const existing = await ctx.db.gymLocation.findFirst({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Location not found.');
    }
    if (isActive && !existing.isActive) {
      await assertLocationCapacity(ctx.db);
    }
    const row = await retryOnConflict(() =>
      ctx.db.$transaction(
        async (tx) => {
          const locations = await tx.gymLocation.findMany({
            where: { gymId: ctx.gymId },
          });
          const current = locations.find((location) => location.id === id);
          if (!current) throw new NotFoundError('Location not found.');
          if (isActive && !current.isActive) {
            const gym = await tx.gym.findFirst({ where: { id: ctx.gymId } });
            if (!gym) throw new NotFoundError('Gym not found.');
            const activeClasses = await tx.gymClass.findMany({
              where: { gymId: ctx.gymId, locationId: id, isActive: true },
              select: { locationId: true, weekdays: true, startTime: true, endTime: true },
            });
            openingHoursService.assertClassesHosted(
              [{ ...current, isActive: true }],
              gym,
              activeClasses
            );
          }
          if (!isActive && current.isActive) {
            if (locations.filter((location) => location.isActive).length <= 1) {
              throw new ValidationError(
                'At least one location must stay active.'
              );
            }
            const activeClasses = await tx.gymClass.findMany({
              where: { gymId: ctx.gymId, locationId: id, isActive: true },
              select: { id: true },
            });
            if (activeClasses.length > 0) {
              throw new ValidationError('Hide classes at this location before closing it.');
            }
          }
          return tx.gymLocation.update({
            where: { id, gymId: ctx.gymId },
            data: { isActive },
          });
        },
        { isolationLevel: 'Serializable' }
      )
    );
    return toDto(row);
  },

  // The location a check-in belongs to. A gym with one active location needs no choice; with
  // several the member picks one. Check-in rejects a gym without an active location.
  async resolveForCheckIn(
    ctx: TenantContext,
    requestedId?: string
  ): Promise<LocationRow | null> {
    const active = await ctx.db.gymLocation.findMany({
      where: { isActive: true },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    if (requestedId) {
      const chosen = active.find((location) => location.id === requestedId);
      if (!chosen) {
        throw new ValidationError('Choose one of the gym locations.');
      }
      return chosen;
    }
    if (active.length > 1) {
      throw new ValidationError('Choose the gym location for this check-in.');
    }
    return active[0] ?? null;
  },

  // Called when a gym is created so check-in works from the first day.
  async createDefault(
    db: Pick<Prisma.TransactionClient, 'gymLocation'>,
    gym: { id: string; address: string; location: string; contactPhone: string }
  ): Promise<string> {
    const location = await db.gymLocation.create({
      data: {
        gymId: gym.id,
        name: 'Main',
        address: gym.address || gym.location,
        phone: gym.contactPhone,
      },
    });
    return location.id;
  },
};
