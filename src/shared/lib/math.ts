/** A value kept between two ends, which are 0 and 1 unless others are given. */
export const clamp = (value: number, least = 0, most = 1): number => Math.min(most, Math.max(least, value));

/** How much of the way from `from` to `to` a value has gone, from 0 to 1. */
export const progress = (value: number, from: number, to: number): number =>
  clamp((value - from) / (to - from));

/** Eases both ends of a movement between 0 and 1. What is outside them stays on them. */
export const smoothstep = (value: number): number => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

/** The angle that `Math` asks for, from one in degrees. */
export const radians = (degrees: number): number => (degrees * Math.PI) / 180;
