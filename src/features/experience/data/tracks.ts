import type { Track } from '../model/timeline';

/** Dates from the resume, in the order they appear on the page. */
export const tracks = [
  { id: 'vtex', spans: [{ start: '2025-03' }] },
  {
    id: 'teaching',
    spans: [
      { start: '2024-02', end: '2024-05' },
      { start: '2024-07', end: '2024-10' },
      { start: '2024-11', end: '2025-04' },
    ],
  },
  { id: 'degree', spans: [{ start: '2023-07', end: '2027-12' }] },
  { id: 'tiabete', spans: [{ start: '2026-01', end: '2026-02' }] },
  { id: 'ockhamlink', spans: [{ start: '2026-04', end: '2026-05' }] },
] as const satisfies readonly Track[];

/** Identifiers of the tracks, so that the texts cannot forget one. */
export type TrackId = (typeof tracks)[number]['id'];
