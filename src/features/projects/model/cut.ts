import { clamp } from '@/shared/lib/math';
/** What Redis holds for the app: the counter, and each link as its code and its address, the newest first. */
export type Memory = { counter: number; links: readonly (readonly [code: string, url: string])[] };

/** The rules of the service that shortens, with the library that names a number given by the caller. */
export function shortener(encode: (id: number) => string) {
  const save = (memory: Memory, url: string) => {
    const known = memory.links.find(([, address]) => address === url);
    if (known) return { memory, result: { code: known[0], existed: true } };
    const counter = memory.counter + 1;
    const code = encode(counter);
    return {
      memory: { counter, links: [[code, url], ...memory.links] } satisfies Memory,
      result: { code, existed: false },
    };
  };
  return {
    save,
    /** The memory after some addresses were already cut. */
    start: (counter: number, urls: readonly string[]): Memory =>
      urls.reduce<Memory>((memory, url) => save(memory, url).memory, { counter, links: [] }),
  };
}

/** Whether the API would take the address: complete, with http or https. */
export function isComplete(text: string): boolean {
  try {
    const { protocol, hostname } = new URL(text);
    return /^https?:$/.test(protocol) && hostname.includes('.');
  } catch {
    return false;
  }
}

/** The name of a part: how much of the address is cut, and how much of its room the name still keeps. */
export function slugAt(amount: number): { cut: number; held: number } {
  const slide = clamp((amount - 0.55) / 0.45);
  return { cut: clamp(amount / 0.65), held: 1 - slide * slide * (3 - 2 * slide) };
}

/** How far the letter at `i` has fallen, from 0 to 1, when the blade is `cut` of the way. */
export const gone = (cut: number, i: number, count: number) => clamp((cut * (count + 5) - i) / 5);

/** How many characters the blade has passed. */
export const reached = (amount: number, count: number) => Math.round(clamp(amount) * count);

/** A drawing that goes from `from` to `to`, both heights of the window where the top of the element is. */
const between = (from: number, to: number) => (top: number, _height: number, viewport: number) =>
  clamp((viewport * from - top) / (viewport * (from - to)));

/** How much of each drawing is done, by where it is in the window. This one is for the slug. */
export const slugDrawn = between(0.88, 0.46);
/** Starts when the razor is at half of the window. */
export const razorDrawn = between(0.5, 0.15);
/** Starts lower than the razor and ends at half of the window. */
export const bladeDrawn = between(0.75, 0.5);
