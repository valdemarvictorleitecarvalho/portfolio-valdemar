/** Where the parts of the section are, in pixels from the top of the window. */
export type View = {
  viewport: number;
  /** Top of the scene. It becomes negative as the visitor goes down. */
  top: number;
  /** The room of the first place, and the one of the second. */
  first: { top: number; bottom: number };
  second: { top: number };
};

/** What the scene shows, everything from 0 to 1. */
export type Moment = {
  /** How far the name of the section is on its way to the corner. */
  settled: number;
  /** How much of the country is written. */
  written: number;
  lens: number;
  /** How much of each trip is drawn. */
  near: number;
  far: number;
};

/** Everything drawn, for whoever asked for no movement. */
export const FINISHED: Moment = { settled: 1, written: 1, lens: 1, near: 1, far: 1 };

const part = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** The picture at a scroll position. The same position always gives the same one, on the way down and on the way up. */
export function momentOf({ viewport, top, first, second }: View): Moment {
  /** How far up the window an edge has gone, from 0 at the bottom to 1 at the top. */
  const risen = (edge: number) => (viewport - edge) / viewport;
  const gone = -top / viewport;
  const gap = (second.top - first.bottom) / viewport;
  return {
    settled: smooth(part(gone, 0.12, 0.5)),
    written: part(gone, 0.25, 0.85),
    lens: smooth(part(risen(first.top), 0.05, 0.35)) * (1 - smooth(part(risen(first.bottom), 0.2, 0.45))),
    near: smooth(part(risen(first.top), 0.3, 0.7)),
    // The second trip leaves once the first place is going away, and arrives with the second one.
    far: smooth(part(risen(first.bottom), 0.4, 0.35 + gap)),
  };
}

/** The scene lasts this many screens where the places come after it, and not beside it. */
export const SCREENS_ALONE = 3.6;

/** Rooms for the places when they are not beside the map, so that the trips are drawn before them. */
export const imagined = (top: number, viewport: number): Pick<View, 'first' | 'second'> => ({
  first: { top: top + viewport * 1.65, bottom: top + viewport * 2.4 },
  second: { top: top + viewport * 3.1 },
});
