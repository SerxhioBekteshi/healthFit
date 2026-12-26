import type { CountryCode } from '../gyms';
import type { CommunityGym } from '../community';

// The membership a member holds in one of their gyms right now (or has queued next).
export interface MyGymMembership {
  planName: string;
  // `active` has started; `upcoming` is paid and queued.
  status: 'active' | 'upcoming';
  startDate: string;
  endDate: string;
}

// One gym the signed-in member belongs to.
export interface MyGym {
  gymId: string;
  name: string;
  location: string;
  country: CountryCode;
  logoUrl: string;
  // Position in the member's own order: 1 = primary, 2 = secondary, 3 = third, ...
  rank: number;
  // The gym the app is showing right now.
  isCurrent: boolean;
  membership: MyGymMembership | null;
}

export interface MyGyms {
  gyms: MyGym[];
  // The member has several gyms and has not chosen a primary one yet.
  needsPrimary: boolean;
}

export interface ExploreGyms {
  country: CountryCode;
  city: string | null;
  cities: string[];
  gyms: CommunityGym[];
  nextCursor: string | null;
}
