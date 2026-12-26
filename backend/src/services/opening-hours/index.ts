import type { Gym } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/errors';
import type { TenantContext } from '@/tenant/context';
import type { OpeningDay, OpeningHours } from '@gym/shared/types';
import {
  openingHoursSchema,
  type OpeningHoursValues,
} from '@gym/shared/validation/opening-hours';

type GymHours = Pick<Gym, 'openingHours' | 'opensAt' | 'closesAt'>;
type ClassTime = { weekdays: number[]; startTime: string; endTime: string };

const daysOf = (gym: GymHours): OpeningDay[] => {
  if (gym.openingHours === null) {
    return Array.from({ length: 7 }, (_, index) => ({
      weekday: index + 1,
      opensAt: gym.opensAt,
      closesAt: gym.closesAt,
    }));
  }
  const stored = openingHoursSchema.safeParse(gym.openingHours);
  if (!stored.success) {
    throw new ValidationError('Stored gym opening hours are invalid.');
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

export const openingHoursService = {
  dayOf(gym: GymHours, weekday: number): OpeningDay {
    const day = daysOf(gym).find((item) => item.weekday === weekday);
    if (!day) throw new ValidationError('Stored gym opening hours are invalid.');
    return day;
  },

  async get(ctx: TenantContext): Promise<OpeningHours> {
    const gym = await requireGym(ctx);
    return { timezone: gym.timezone, days: daysOf(gym) };
  },

  async update(
    ctx: TenantContext,
    input: OpeningHoursValues
  ): Promise<OpeningHours> {
    const activeClasses = await ctx.db.gymClass.findMany({
      where: { isActive: true },
      select: { weekdays: true, startTime: true, endTime: true },
    });
    if (activeClasses.some((gymClass) => !withinHours(input.days, gymClass))) {
      throw new ValidationError(
        'An active class falls outside the new opening hours. Update or hide classes first.'
      );
    }
    await ctx.db.gym.updateMany({
      where: { id: ctx.gymId },
      data: {
        openingHours: {
          days: [...input.days].sort((a, b) => a.weekday - b.weekday),
        },
      },
    });
    return openingHoursService.get(ctx);
  },

  async assertClassTime(ctx: TenantContext, gymClass: ClassTime): Promise<void> {
    const gym = await requireGym(ctx);
    if (!withinHours(daysOf(gym), gymClass)) {
      throw new ValidationError(
        'Class must take place during opening hours on every selected day.'
      );
    }
  },
};
