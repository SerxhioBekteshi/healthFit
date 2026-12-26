import { z } from 'zod';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid time.');

const openingDaySchema = z
  .object({
    weekday: z.number().int().min(1).max(7),
    opensAt: time.nullable(),
    closesAt: time.nullable(),
  })
  .refine(
    (day) =>
      (day.opensAt === null && day.closesAt === null) ||
      (day.opensAt !== null &&
        day.closesAt !== null &&
        day.opensAt < day.closesAt),
    {
      message: 'Closing time must be after opening time.',
      path: ['closesAt'],
    }
  );

export const openingHoursSchema = z
  .object({
    days: z.array(openingDaySchema).length(7, 'Set all seven days.'),
  })
  .refine((schedule) => new Set(schedule.days.map((day) => day.weekday)).size === 7, {
    message: 'Set each weekday once.',
    path: ['days'],
  })
  .refine((schedule) => schedule.days.some((day) => day.opensAt !== null), {
    message: 'Keep at least one day open.',
    path: ['days'],
  });

export type OpeningHoursValues = z.infer<typeof openingHoursSchema>;
