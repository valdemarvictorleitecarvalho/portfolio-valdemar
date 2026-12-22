/** How spread the arrival of the characters is. With 0 they would all arrive together. */
const SPREAD = 0.35;

/** A number between 0 and 1 that looks random and is always the same for a cell. */
export function scramble(x: number, y: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Progress of one character while the face assembles. `order` decides whether it arrives early or late. */
export const assembleCell = (order: number, progress: number) =>
  Math.min(1, Math.max(0, progress * (1 + SPREAD) - order * SPREAD));
