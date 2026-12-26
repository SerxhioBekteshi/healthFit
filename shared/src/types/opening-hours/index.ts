export interface OpeningDay {
  weekday: number;
  opensAt: string | null;
  closesAt: string | null;
}

export interface OpeningHours {
  timezone: string;
  days: OpeningDay[];
}
