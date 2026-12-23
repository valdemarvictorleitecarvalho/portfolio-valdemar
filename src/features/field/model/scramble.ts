const LETTERS = 'ABCDEGIMNOPRST';

/** A letter that looks random and is always the same for a cell. Written before the right one is chosen. */
export function scramble(x: number, y: number): string {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return LETTERS[Math.floor((value - Math.floor(value)) * LETTERS.length)] ?? 'A';
}
