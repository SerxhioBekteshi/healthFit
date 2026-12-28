import type { Gym, GymLocation } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/errors';
import type { TenantContext } from '@/tenant/context';
import { retryOnConflict } from '@/utils/transactions';
import type {
  LocationOpeningHours,
  OpeningDay,
  OpeningHours,
} from '@gym/shared/types';
import {
  openingHoursSchema,
  type OpeningHoursValues,
} from '@gym/shared/validation/opening-hours';

type LegacyHours = Pick<Gym, 'opensAt' | 'closesAt'>;
type LocationHours = Pick<GymLocation, 'id' | 'isActive' | 'openingHours'>;
type ClassTime = { locationId: string; weekdays: number[]; startTime: string; endTime: string };

const daysOf = (location: LocationHours, gym: LegacyHours): OpeningDay[] => {
  if (location.openingHours === null) {
    return Array.from({ length: 7 }, (_, index) => ({
      weekday: index + 1,
      opensAt: gym.opensAt,
      closesAt: gym.closesAt,
    }));
  }
  const stored = openingHoursSchema.safeParse(location.openingHours);
  if (!stored.success) {
    throw new ValidationError('Stored location opening hours are invalid.');
  }
  return stored.data.days;
};

const requireGym = async (ctx: TenantContext): Promise<Gym> => {
  const gym = await ctx.db.gym.findFirst({ where: { id: ctx.gymId } });
  if (!gym) throw new NotFoundError('Gym not found.');
  return gym;
};

const withinHours = (days: OpeningDay[], gymClass: ClassTime): boolean =>
  gymClass.weekdays.every((weekday) => {
    const day = days.find((item) => item.weekday === weekday);
    return (
      day?.opensAt !== null &&
      day?.opensAt !== undefined &&
      day.closesAt !== null &&
      gymClass.startTime >= day.opensAt &&
      gymClass.endTime <= day.closesAt
    );
  });

const toDto = (
  location: LocationHours,
  gym: LegacyHours
): LocationOpeningHours => ({
  locationId: location.id,
  days: daysOf(location, gym),
});

export const openingHoursService = {
  dayOf(
    location: LocationHours,
    gym: LegacyHours,
    weekday: number
  ): OpeningDay {
    const day = daysOf(location, gym).find((item) => item.weekday === weekday);
    if (!day) {
      throw new ValidationError('Stored location opening hours are invalid.');
    }
    return day;
  },

  // Every active class must fit its own active location's schedule.
  assertClassesHosted(
    locations: LocationHours[],
    gym: LegacyHours,
    classes: ClassTime[]
  ): void {
    if (
      classes.some(
        (gymClass) =>
          !locations.some(
            (location) =>
              location.id === gymClass.locationId &&
              location.isActive && withinHours(daysOf(location, gym), gymClass)
          )
      )
    ) {
      throw new ValidationError(
        'An active class falls outside this location’s opening hours. Update or hide its classes first.'
      );
    }
  },

  async get(ctx: TenantContext): Promise<OpeningHours> {
    const [gym, locations] = await Promise.all([
      requireGym(ctx),
      ctx.db.gymLocation.findMany({
        where: ctx.role === 'client' ? { isActive: true } : {},
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      }),
    ]);
    return {
      timezone: gym.timezone,
      locations: locations.map((location) => toDto(location, gym)),
    };
  },

  async update(
    ctx: TenantContext,
    locationId: string,
    input: OpeningHoursValues
  ): Promise<LocationOpeningHours> {
    const gym = await requireGym(ctx);
    const schedule = {
      days: [...input.days].sort((a, b) => a.weekday - b.weekday),
    };
    return retryOnConflict(() =>
      ctx.db.$transaction(
        async (tx) => {
          const locations = await tx.gymLocation.findMany({
            where: { gymId: ctx.gymId },
          });
          const location = locations.find((item) => item.id === locationId);
          if (!location) throw new NotFoundError('Location not found.');
          if (location.isActive) {
            const activeClasses = await tx.gymClass.findMany({
              where: { gymId: ctx.gymId, locationId, isActive: true },
              select: { locationId: true, weekdays: true, startTime: true, endTime: true },
            });
            openingHoursService.assertClassesHosted(
              locations.map((item) =>
                item.id === locationId
                  ? { ...item, openingHours: schedule }
                  : item
              ),
              gym,
              activeClasses
            );
          }
          await tx.gymLocation.updateMany({
            where: { id: locationId, gymId: ctx.gymId },
            data: { openingHours: schedule },
          });
          return { locationId, days: schedule.days };
        },
        { isolationLevel: 'Serializable' }
      )
    );
  },

  async assertClassTime(
    ctx: TenantContext,
    gymClass: ClassTime
  ): Promise<void> {
    const [gym, location] = await Promise.all([
      requireGym(ctx),
      ctx.db.gymLocation.findFirst({ where: { id: gymClass.locationId, isActive: true } }),
    ]);
    if (!location || !withinHours(daysOf(location, gym), gymClass)) {
      throw new ValidationError(
        'Class must fit within its location’s opening hours on every selected day.'
      );
    }
  },
};
