import { apiClient } from '@/services/api';
import type {
  Gym,
  GymAddress,
  GymBranding,
  PlatformDomainSettings,
} from '@gym/shared/types';
import type { GymFormValues } from '@gym/shared/validation/gyms';

export const gymsService = {
  list: () => apiClient.get<Gym[]>('/gyms'),
  create: (input: GymFormValues) => apiClient.post<Gym>('/gyms', input),
  update: (id: string, input: GymFormValues) =>
    apiClient.patch<Gym>(`/gyms/${id}`, input),
  setActive: (id: string, isActive: boolean) =>
    apiClient.patch<Gym>(`/gyms/${id}/status`, { isActive }),
  verifyDomain: (id: string) =>
    apiClient.post<Gym>(`/gyms/${id}/verify-domain`),
  // Gym admin: checks the DNS records of the gym's own domain.
  verifyOwnDomain: () => apiClient.post<GymAddress>('/gyms/my-domain/verify'),
  domainSettings: () =>
    apiClient.get<PlatformDomainSettings>('/gyms/domain-settings'),
  // Public: the gym behind the address the sign-in page was opened on, or null.
  branding: (host: string) =>
    apiClient.get<GymBranding | null>(
      `/gyms/branding?host=${encodeURIComponent(host)}`
    ),
};
