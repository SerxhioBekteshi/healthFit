import { apiClient } from '@/api/client';
import type {
  AttendanceDays,
  AttendanceHistoryPage,
  AttendanceRecord,
  GymLocation,
} from '@gym/shared/types';
import type { AttendanceHistoryQuery } from '@gym/shared/validation/attendance';

export const attendanceService = {
  history: (cursor?: string, filters: Pick<AttendanceHistoryQuery, 'from' | 'to' | 'locationId'> = {}) =>
    apiClient.get<AttendanceHistoryPage>('/attendance/history', { cursor, ...filters }),
  historyLocations: () =>
    apiClient.get<Pick<GymLocation, 'id' | 'name'>[]>('/attendance/history/locations'),
  // The days of one month (YYYY-MM) on which the member checked in.
  days: (month: string) =>
    apiClient.get<AttendanceDays>('/attendance/days', { month }),
  // A member checks themselves out; the server finds their open visit.
  checkOut: () => apiClient.post<AttendanceRecord>('/attendance/check-out', {}),
};
