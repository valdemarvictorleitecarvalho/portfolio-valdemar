/** A place in a drawing, as fractions of its width and height. */
export type Place = { x: number; y: number };

/** Two pieces that know each other, by position. */
export type Link = readonly [number, number];

const at = (x: number, y: number): Place => ({ x, y });

/** The arrangements that the drawing can show. */
export type ArchitectureId = 'mvc' | 'features' | 'hexagonal';

/**
 * Six pieces placed in three ways. In `hexagonal` the first two are the rule and its port, which the drawing marks.
 */
export const ARCHITECTURES: Record<ArchitectureId, { places: readonly Place[]; links: readonly Link[] }> = {
  mvc: {
    places: [at(0.3, 0.1), at(0.3, 0.37), at(0.3, 0.63), at(0.72, 0.63), at(0.72, 0.1), at(0.3, 0.9)],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [2, 5],
    ],
  },
  features: {
    places: [at(0.15, 0.5), at(0.38, 0.5), at(0.62, 0.5), at(0.5, 0.9), at(0.85, 0.5), at(0.5, 0.1)],
    links: [
      [5, 0],
      [5, 1],
      [5, 2],
      [5, 4],
      [0, 3],
      [1, 3],
      [2, 3],
      [4, 3],
    ],
  },
  hexagonal: {
    places: [at(0.5, 0.54), at(0.5, 0.26), at(0.15, 0.16), at(0.85, 0.16), at(0.15, 0.86), at(0.85, 0.86)],
    links: [
      [0, 1],
      [2, 0],
      [1, 3],
      [0, 4],
      [1, 5],
    ],
  },
};

/** The page that did everything, and where each of its parts went after the refactoring. */
const TANGLED = [at(0.5, 0.5), at(0.2, 0.3), at(0.8, 0.28), at(0.3, 0.8), at(0.76, 0.76), at(0.5, 0.12)];
const CLEAN = [at(0.14, 0.14), at(0.5, 0.14), at(0.5, 0.5), at(0.5, 0.86), at(0.84, 0.86), at(0.14, 0.5)];

/** Every knot of the old page. The ones marked as kept are the ones that the new code still needs. */
const KNOTS: readonly { ends: Link; kept: boolean }[] = [
  { ends: [0, 1], kept: true },
  { ends: [0, 2], kept: false },
  { ends: [0, 3], kept: false },
  { ends: [0, 4], kept: false },
  { ends: [0, 5], kept: true },
  { ends: [1, 3], kept: false },
  { ends: [2, 4], kept: false },
  { ends: [5, 1], kept: false },
  { ends: [3, 4], kept: true },
  { ends: [2, 1], kept: false },
  { ends: [1, 2], kept: true },
  { ends: [2, 3], kept: true },
];

/** The drawing of the refactoring at a moment from 0 to 1. A link that is not needed fades as it goes. */
export function untangled(moment: number) {
  const mix = (from: number, to: number) => from + (to - from) * moment;
  return {
    places: TANGLED.map((from, i) => {
      const to = CLEAN[i] ?? from;
      return at(mix(from.x, to.x), mix(from.y, to.y));
    }),
    links: KNOTS.map(({ ends, kept }, i) => ({
      ends,
      weight: kept ? 1 : 1 - moment,
      // How far the knot bends away from a straight line, to one side or the other.
      bend: (i % 2 ? 0.16 : -0.16) * (1 - moment),
    })),
  };
}
