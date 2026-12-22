import { describe, expect, it } from 'vitest';
import { activeIn, monthNumber, nameOf, piecesOf, scaleOf, type Track } from './timeline';

const today = '2026-06';
const tracks: Track[] = [
  { id: 'degree', spans: [{ start: '2025-01', end: '2027-03' }] },
  { id: 'job', spans: [{ start: '2026-01' }] },
  {
    id: 'teaching',
    spans: [
      { start: '2025-02', end: '2025-03' },
      { start: '2025-06', end: '2025-08' },
    ],
  },
];

describe('the scale', () => {
  it('covers whole years', () => {
    expect(scaleOf(tracks, today)).toEqual({ from: monthNumber('2025-01'), to: monthNumber('2028-01') });
  });
});

describe('piecesOf', () => {
  const scale = { from: monthNumber('2026-01'), to: monthNumber('2027-01') };

  it('leaves what is still ahead for the dashed line', () => {
    expect(piecesOf({ start: '2026-01', end: '2026-12' }, today, scale)).toEqual([
      { start: 0, length: 0.5, ahead: false },
      { start: 0.5, length: 0.5, ahead: true },
    ]);
  });

  it('ends in the current month when it is still going on', () => {
    expect(piecesOf({ start: '2026-04' }, today, scale)).toEqual([
      { start: 0.25, length: 0.25, ahead: false },
    ]);
  });
});

describe('activeIn', () => {
  it('finds everything that shares a month, including its first and last', () => {
    expect(activeIn(tracks, monthNumber('2025-03'), today)).toEqual(['degree', 'teaching']);
    expect(activeIn(tracks, monthNumber('2026-01'), today)).toEqual(['degree', 'job']);
  });

  it('respects the gaps, and does not promise the future', () => {
    expect(activeIn(tracks, monthNumber('2025-04'), today)).toEqual(['degree']);
    expect(activeIn(tracks, monthNumber('2026-07'), today)).toEqual(['degree']);
    expect(activeIn(tracks, monthNumber('2027-04'), today)).toEqual([]);
  });
});

describe('nameOf', () => {
  it('writes the month in the language of the page', () => {
    expect(nameOf(monthNumber('2025-03'), 'en')).toBe('March 2025');
    expect(nameOf(monthNumber('2025-12'), 'pt-BR')).toBe('dezembro de 2025');
  });
});
