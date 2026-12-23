/** A point of the Earth, in degrees. */
export type Place = { latitude: number; longitude: number };

const EARTH_RADIUS = 6371.0088;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Kilometres between two places in a straight line, following the curve of the Earth. */
export function distance(from: Place, to: Place): number {
  const [a, b] = [radians(from.latitude), radians(to.latitude)];
  const across = Math.sin((radians(to.longitude) - radians(from.longitude)) / 2) ** 2;
  const along = Math.sin((b - a) / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(along + Math.cos(a) * Math.cos(b) * across));
}
