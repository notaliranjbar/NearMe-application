
import { locations } from "../data/PlacesLocations";
export const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; 
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};
export const getNearestLocationsIds = (location, maxDistanceKm = 2) => {
  if (!location || !location.lat || !location.lng) return [];
  return locations
    .map((parking) => ({
      ...parking,
      distance: getDistance(location.lat, location.lng, parking.lat, parking.lng),
    }))
    .filter((p) => p.distance <= maxDistanceKm)
    .sort((a, b) => a.distance - b.distance) 
    .map((p) => p.id);
};
