/** Takes how much of the time has passed and gives how much of the way is done, both from 0 to 1. */
export type Ease = (passed: number) => number;

/** A CSS `cubic-bezier` as a function, for what follows the clock of a demonstration and not a transition. */
const bezier = (x1: number, y1: number, x2: number, y2: number): Ease => {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (passed) => {
    if (passed <= 0) return 0;
    if (passed >= 1) return 1;
    // The curve gives x and y for a parameter. The parameter of an x has no short formula, so it is searched.
    let [low, high] = [0, 1];
    for (let i = 0; i < 20; i++) {
      const middle = (low + high) / 2;
      if (at(x1, x2, middle) < passed) low = middle;
      else high = middle;
    }
    return at(y1, y2, low);
  };
};

/** For what answers something. The same curve as `--ease-out`. */
export const easeOut = bezier(0.23, 1, 0.32, 1);
/** For what crosses the stage. The same curve as `--ease-in-out`. */
export const easeInOut = bezier(0.77, 0, 0.175, 1);
/** For what never stops completely, like a day. */
export const easeSoft = bezier(0.45, 0.05, 0.25, 1);
/** For what moves at a steady pace. It only keeps the progress between 0 and 1. */
export const linear: Ease = (passed) => Math.min(1, Math.max(0, passed));

/** How much is done of something that starts at a moment and takes some seconds. */
export const ramp = (now: number, start: number, duration: number, ease: Ease = easeOut) =>
  ease((now - start) / duration);

/** At a moment, during some seconds, these values move to others. */
export type Key<Values> = readonly [start: number, duration: number, to: Partial<Values>, ease?: Ease];

/** Values that move at some moments. It depends only on the time, so the demonstration can go to any point of it. */
export const track =
  <Values extends Record<string, number>>(
    first: Values,
    keys: readonly Key<Values>[],
    usual: Ease = easeInOut,
  ) =>
  (now: number): Values => {
    const values: Record<string, number> = { ...first };
    for (const [start, duration, to, ease = usual] of keys) {
      if (now < start) break;
      const done = ramp(now, start, duration, ease);
      for (const [name, target] of Object.entries(to) as [string, number][]) {
        const from = values[name] ?? 0;
        values[name] = from + (target - from) * done;
      }
    }
    return values as Values;
  };
