import './mark.css';

/**
 * What the pen of a reviewer writes. The circle is two arcs because a hand turns back in the middle of one, and each
 * part is uncovered in the direction in which it is drawn.
 */
const STROKES = {
  circle: [
    'M5 60C1 28 24 3 58 3 86 3 101 24 97 50',
    'M97 50C94 82 68 98 40 96 16 94 3 78 5 55 7 32 20 14 40 7',
  ],
  tick: ['M4 56C16 66 25 80 32 94 46 58 68 26 97 4'],
  caret: ['M6 96C22 64 36 34 50 6 63 36 78 66 95 94'],
  line: ['M1 58C24 18 47 84 99 34'],
  // A quick stroke through words, a little uphill, as a hand crosses something out.
  strike: ['M0 64C24 50 58 60 100 34'],
} as const;

/** A mark of the red pen. It takes the size of the box that its place gives to it, and it says nothing by itself. */
export function Mark({ kind }: Readonly<{ kind: keyof typeof STROKES }>) {
  return (
    <span className="mark" data-kind={kind} aria-hidden="true">
      {STROKES[kind].map((d) => (
        <svg key={d} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={d} />
        </svg>
      ))}
    </span>
  );
}
