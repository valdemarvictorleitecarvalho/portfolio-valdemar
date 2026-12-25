import { useRef } from 'react';
import { fill } from '@/features/i18n';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import { rises } from '../model/glucose';
import type { Curve } from '../model/page';
import './curve.css';

/** One stroke for each project of the programme. The semifinalists rise when the ruler is in view. */
export function Ruler({ curve }: Readonly<{ curve: Curve }>) {
  const { projects, chosen, words } = curve;
  const strokes = useRef<HTMLDivElement>(null);
  usePen(strokes, drawnAcross, (element) => ({
    paint: (amount) => element.toggleAttribute('data-waiting', amount < 1),
    finish: () => element.removeAttribute('data-waiting'),
  }));
  const label = fill(words.ruler.label, { projects: `${projects}`, chosen: `${chosen}` });
  return (
    <div className="ruler">
      <div ref={strokes} className="ruler-strokes" role="img" aria-label={label}>
        {Array.from({ length: projects }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the strokes are only their positions
          <i key={i} data-in={rises(i, projects, chosen) || undefined} />
        ))}
      </div>
      <p className="ruler-numbers">
        <span>
          <b>{projects}</b> {words.ruler.projects}
        </span>
        <span className="ruler-chosen">
          <b>{chosen}</b> {words.ruler.chosen}
        </span>
      </p>
    </div>
  );
}
