import type { LineId } from '../data/map';

/** Everything the map says in one language. The names of technologies are the same in all of them. */
export type SkillsText = {
  heading: string;
  /** Width of the heading in its own size, to fit it in one line. */
  ems: number;
  lead: string;
  choose: string;
  lines: Record<LineId, { name: string; about: string }>;
  /** Link from a line to its project. */
  project: string;
  /** Other lines at the same stop, with `{lines}`. */
  also: string;
  more: string;
};
