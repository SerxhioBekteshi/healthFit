import type { GymLocation } from '@gym/shared/types';

// The owner's map link wins, followed by the pin or an address search for older locations.
export const locationMapLink = (
  location: Pick<GymLocation, 'latitude' | 'longitude' | 'mapUrl' | 'address'>
): string | null => {
  if (location.mapUrl) return location.mapUrl;
  const query =
    location.latitude != null && location.longitude != null
      ? `${location.latitude},${location.longitude}`
      : location.address.trim();
  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null;
};
