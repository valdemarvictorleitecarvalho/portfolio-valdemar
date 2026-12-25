/** The rules that the page of TiaBete lets the visitor try, and the lines that it draws with them. */

/** A reading against the goals of a person, as the home of the app compares them. */
export function status(value: number, [min, max]: readonly [number, number]): 'low' | 'inside' | 'high' {
  if (value < min) return 'low';
  return value > max ? 'high' : 'inside';
}

/** Where the number on the home comes from, so many minutes after the last time that the sensor was asked. */
export function source(minutes: number, kept: number, sensorOff: boolean): 'saved' | 'sensor' | 'written' {
  if (minutes < kept) return 'saved';
  return sensorOff ? 'written' : 'sensor';
}

/** The latest of some things in order that already happened at an hour. */
export const lastBefore = <T extends { hour: number }>(things: readonly T[], hour: number): T | undefined =>
  things.findLast((thing) => thing.hour <= hour);

/**
 * Which recipes go to the phone. The real rule is a function of the database that is not public, so this one is a
 * simplification that the page declares: half of the ingredients or more.
 */
export function cook(
  recipes: readonly { id: string; needs: readonly string[] }[],
  pantry: ReadonlySet<string>,
) {
  const bank = recipes.map(({ id, needs }) => {
    const has = needs.filter((need) => pantry.has(need)).length;
    return { id, has, of: needs.length, goes: has * 2 >= needs.length };
  });
  const phone = bank.filter(({ goes }) => goes).sort((a, b) => b.has / b.of - a.has / a.of);
  return { bank, phone };
}

/** Whether a stroke of the ruler is one of the chosen, which are spread evenly along it. */
export const rises = (at: number, total: number, chosen: number): boolean =>
  Math.floor(((at + 1) * chosen) / total) > Math.floor((at * chosen) / total);

/** How far from the line each letter of a name arrives, in parts of its size. Shaped like a day of readings. */
const READINGS = [0.1, 0.34, 0.5, 0.2, -0.16, -0.42, -0.24, 0.04, 0.3, 0.14, -0.1, -0.28, 0];

/** How far a letter is from its line when so much of the way, from 0 to 1, was scrolled. */
export const offsetOf = (letter: number, amount: number): number =>
  (READINGS[letter % READINGS.length] ?? 0) * (1 - amount) ** 2;

/** How much of the way a name has settled: nothing as it enters the window, all of it around the middle. */
export const settled = (top: number, _height: number, viewport: number): number =>
  Math.min(1, Math.max(0, (viewport - top) / (viewport * 0.45)));

/**
 * The way of a message between the lanes of a drawing, one piece for each step, from left to right. A lost message
 * stops half way and is crossed out.
 */
export function tracePath(
  steps: readonly { from: number; to: number; lost?: boolean }[],
  { width, height }: { width: number; height: number },
  lanes: number,
): string[] {
  const span = width / steps.length;
  const level = (lane: number) => Math.round(((lane + 0.5) * height) / lanes);
  return steps.map(({ from, to, lost }, i) => {
    const x = Math.round(i * span);
    if (!lost) return `M${x} ${level(from)}h${span * 0.3}L${x + span * 0.7} ${level(to)}h${span * 0.3}`;
    const [stopX, stopY] = [x + span * 0.5, Math.round((level(from) + level(to)) / 2)];
    return `M${x} ${level(from)}h${span * 0.2}L${stopX} ${stopY}m-6 -8l12 16m0 -16l-12 16`;
  });
}
