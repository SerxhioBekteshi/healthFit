import type { CountryCode } from '../gyms';
import type { GymSubscriptionCycle } from '../gym-subscriptions';

export type SignupRequestStatus = 'pending' | 'approved' | 'rejected';

// A gym owner's application; the password hash is never part of it.
export interface SignupRequest {
  id: string;
  ownerName: string;
  email: string;
  phone: string;
  gymName: string;
  country: CountryCode;
  location: string;
  address: string;
  locationsCount: number;
  notes: string;
  // What the owner chose while applying; the platform can still change it when approving.
  planId: string | null;
  planName: string | null;
  cycle: GymSubscriptionCycle;
  subdomain: string;
  // The gym's own domain (paid add-on); empty when it stays on the platform address.
  customDomain: string;
  status: SignupRequestStatus;
  reviewNote: string;
  reviewedAt: string | null;
  // The gym created on approval.
  gymId: string | null;
  createdAt: string;
}
