import type { GymLocation } from '@gym/shared/types';

// Use the owner's map link or pin; older locations without a pin can still open an address search.
export const mapUrl = (location: GymLocation): string | null => {
  if (location.mapUrl) return location.mapUrl;
  const query =
    location.latitude !== null && location.longitude !== null
      ? `${location.latitude},${location.longitude}`
      : location.address.trim();
  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null;
};
