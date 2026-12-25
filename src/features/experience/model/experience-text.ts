import type { TrackId } from '../data/tracks';

/** A place where I worked or studied, as it appears on the page. */
export type Role = {
  /** Tracks of the timeline that belong to it. */
  track: TrackId;
  place: string;
  title: string;
  /** Written by hand, because "present" is a word. */
  period: string;
  /** Said after the period while its last month has not passed, such as "expected". */
  ahead?: string;
  points: readonly string[];
};

/** Everything the section says in one language. */
export type ExperienceText = {
  heading: string;
  /** Width of the heading in the font of the name, divided by its size. It is as wide as the time it measures. */
  ems: number;
  lead: string;
  /** Label of the control that moves through the months. */
  month: string;
  /** Said when nothing was going on, for screen readers. */
  nothing: string;
  /** Short names for the drawing. */
  names: Record<TrackId, string>;
  roles: readonly Role[];
};
