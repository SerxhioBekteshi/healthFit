import { z } from 'zod';
import { isoDateSchema } from '../common';

export const checkInSchema = z.object({
  clientId: z.string().trim().min(1, 'Enter a check-in code.'),
  // Required when the gym has several active locations.
  locationId: z.string().trim().min(1).optional(),
});

export type CheckInValues = z.infer<typeof checkInSchema>;

// A member code or card number; the same scan checks a member in, or out when they are inside.
export const scanSchema = z.object({
  code: z.string().trim().min(1, 'Enter a check-in code.'),
  locationId: z.string().trim().min(1).optional(),
});

export type ScanValues = z.infer<typeof scanSchema>;

// Staff name the member; a member checking themselves out sends nothing.
export const checkOutSchema = z.object({
  clientId: z.string().trim().min(1).optional(),
});

export type CheckOutValues = z.infer<typeof checkOutSchema>;

// `GET /attendance/days` query: the month to show, as YYYY-MM.
export const attendanceDaysQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});

export type AttendanceDaysQuery = z.infer<typeof attendanceDaysQuerySchema>;

export const attendanceHistoryQuerySchema = z
  .object({
    cursor: z.string().min(1).optional(),
    limit: z.coerce.number().int().positive().optional(),
    locationId: z.string().trim().min(1).optional(),
    from: isoDateSchema.optional(),
    to: isoDateSchema.optional(),
  })
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    message: 'The start date must not be after the end date.',
    path: ['to'],
  });

export type AttendanceHistoryQuery = z.infer<typeof attendanceHistoryQuerySchema>;
