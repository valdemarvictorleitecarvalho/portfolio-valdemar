import type { Point } from '@/shared/lib/projection';
import type { Score } from './player';
import type { Rect } from './states';

/** How the stage is framed. A phone shows less of the app, closer, with the explanations above it. */
export type Layout = 'wide' | 'tall';

/**
 * Who leads a demonstration, which is the identity of its motion: the lens of an inspection, the pen that draws a day,
 * the cut that leaves only what is needed, or the route from a question to its answer.
 */
export type MarkKind = 'lens' | 'pen' | 'cut' | 'route';

/** An explanation in the margin: when it is there, where, and the place on the stage that its line goes to. */
export type NoteFacts = {
  from: number;
  until: number;
  /** Left, top and width, in pixels of the stage. */
  at: readonly [x: number, y: number, width: number];
  target: (now: number) => Point;
};

/** A demonstration in one layout: its time, and where everything is on the stage at each moment. */
export type Scene<Note extends string = string> = {
  /** Size of the drawing. The stage grows or shrinks to the place it has on the page. */
  size: { width: number; height: number };
  score: Score;
  notes: readonly (NoteFacts & { name: Note })[];
  /** For each press, the place that answers and the part of it that gets the mark, when the visitor has to press. */
  spots: readonly { area: Rect; mark: Rect }[];
  /** Where the instruction goes when there is no explanation above it. */
  rest: Point;
};

/** The words of a demonstration in one language. A missing one does not compile. */
export type DemoWords<
  Step extends string = string,
  Press extends string = string,
  Note extends string = string,
> = {
  /** Name of each step on the line of time. */
  steps: Record<Step, string>;
  /** What the visitor has to do at each press. */
  presses: Record<Press, string>;
  notes: Record<Note, string>;
};

/** The box around some points of the stage. */
export function boxAround(points: readonly Point[]): Rect {
  const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  return [left, top, Math.max(...xs) - left, Math.max(...ys) - top];
}

/** The four corners of a place. */
export const cornersOf = ([x, y, width, height]: Rect): Point[] => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height },
];
