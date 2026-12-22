/** A position on the stage, in CSS pixels. */
export type Point = { x: number; y: number };

/** Seconds without pointer movement until the lens goes back to rest. */
const REST_AFTER = 6;

/** Moves a value towards its target. `time` is how long it takes to cover 63% of the way, at any frame rate. */
export const follow = (from: number, to: number, step: number, time: number) =>
  to + (from - to) * Math.exp(-step / time);

/** Where the lens should go: to the pointer, or back to its rest when there is none or it has stopped. */
export function lensTarget({
  pointer,
  idleFor,
  rest,
}: {
  pointer: Point | null;
  idleFor: number;
  rest: Point;
}) {
  const resting = !pointer || idleFor > REST_AFTER;
  return { ...(resting ? rest : pointer), resting };
}
