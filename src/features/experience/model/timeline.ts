/** A month as `2025-03`. */
export type Month = `${number}-${number}`;

/** A stretch of time. Without an end, it is still going on. */
export type Span = { start: Month; end?: Month };

/** Something on the timeline, made of one or more stretches. */
export type Track = { id: string; spans: readonly Span[] };

const MONTHS = 12;

/** Number of a month since year zero, so that months can be subtracted. */
export function monthNumber(month: Month): number {
  const [year = 0, number = 1] = month.split('-').map(Number);
  return year * MONTHS + number - 1;
}

/** First month of the drawing and the one after the last: whole years, so that the scale is easy to read. */
export function scaleOf(tracks: readonly Track[], today: Month): { from: number; to: number } {
  const all = tracks.flatMap(({ spans }) => spans.flatMap(({ start, end = today }) => [start, end]));
  const numbers = all.map(monthNumber);
  return {
    from: Math.floor(Math.min(...numbers) / MONTHS) * MONTHS,
    to: (Math.floor(Math.max(...numbers) / MONTHS) + 1) * MONTHS,
  };
}

/** Part of a stretch that has a place in the drawing. What has not happened yet stays a dashed line. */
export type Piece = { start: number; length: number; ahead: boolean };

/** Cuts a stretch where today is. Positions are fractions of the scale, and the last month counts whole. */
export function piecesOf(span: Span, today: Month, scale: { from: number; to: number }): Piece[] {
  const now = monthNumber(today) + 1;
  const start = monthNumber(span.start);
  const end = span.end ? monthNumber(span.end) + 1 : now;
  const width = scale.to - scale.from;
  const piece = (from: number, to: number, ahead: boolean) => ({
    start: (from - scale.from) / width,
    length: (to - from) / width,
    ahead,
  });
  return [piece(start, Math.min(end, now), false), piece(Math.max(start, now), end, true)].filter(
    ({ length }) => length > 0,
  );
}

/** The tracks in the order in which they began, which is how time reads. */
export const inTime = <T extends Track>(tracks: readonly T[]): T[] => {
  const began = ({ spans }: Track) => Math.min(...spans.map(({ start }) => monthNumber(start)));
  return [...tracks].sort((a, b) => began(a) - began(b));
};

/** What was going on in a month, by its number. */
export const activeIn = <Id extends string>(
  tracks: readonly (Track & { id: Id })[],
  month: number,
  today: Month,
): Id[] =>
  tracks
    .filter(({ spans }) =>
      spans.some(({ start, end }) => monthNumber(start) <= month && month <= monthNumber(end ?? today)),
    )
    .map(({ id }) => id);

/** Writes a month in a language, such as "March 2025". */
export const nameOf = (month: number, lang: string, style: 'long' | 'short' = 'long') =>
  new Intl.DateTimeFormat(lang, { month: style, year: 'numeric', timeZone: 'UTC' }).format(
    Date.UTC(Math.floor(month / MONTHS), month % MONTHS),
  );

/** The month of a moment in a time zone. */
export function monthOf(moment: Date, timeZone: string): Month {
  const parts = new Intl.DateTimeFormat('en', { year: 'numeric', month: '2-digit', timeZone }).formatToParts(
    moment,
  );
  const of = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${of('year')}-${of('month')}` as Month;
}
