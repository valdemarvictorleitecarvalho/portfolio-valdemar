/** Who writes a slice of a plan: him, him with hints, or the agent. */
export type TrackId = 'hand' | 'mentor' | 'delegated';

/** Slices of the plans of dk-pr-auto-fix by who writes them, counted on 2026-12-24. */
export const SLICES: Record<TrackId, number> = { hand: 9, mentor: 15, delegated: 14 };

/** One entry for each slice, grouped by track. */
export const slices = (): TrackId[] =>
  (Object.entries(SLICES) as [TrackId, number][]).flatMap(([track, count]) =>
    Array<TrackId>(count).fill(track),
  );
