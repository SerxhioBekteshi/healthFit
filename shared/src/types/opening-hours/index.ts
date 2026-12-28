export interface OpeningDay {
  weekday: number;
  opensAt: string | null;
  closesAt: string | null;
}

export interface LocationOpeningHours {
  locationId: string;
  days: OpeningDay[];
}

export interface OpeningHours {
  timezone: string;
  locations: LocationOpeningHours[];
}
