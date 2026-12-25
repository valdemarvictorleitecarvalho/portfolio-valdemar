import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/shared/lib/motion';
import { useNear } from '@/shared/lib/near';
import type * as Pieces from '../data/map.generated';
import type { prints } from '../data/prints.generated';
import { useScene } from '../hooks/use-scene';
import type { FieldContent } from '../index.server';
import { Country } from './country';
import { Stop } from './stop';

/** What the section draws with. The photos and the map appear without it, only not as characters. */
type Drawings = { prints: typeof prints; pieces: typeof Pieces };

/** Where the work took Valdemar: the country, the two trips over it, and what he saw in each place. */
export function Field({ content }: Readonly<{ content: FieldContent }>) {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const near = useNear(root, true);
  const [drawings, setDrawings] = useState<Drawings | null>(null);
  const [first, second] = content.stops;

  useEffect(() => {
    if (!near) return;
    let gone = false;
    Promise.all([import('../data/prints.generated'), import('../data/map.generated')]).then(
      ([loaded, pieces]) => {
        if (!gone) setDrawings({ prints: loaded.prints, pieces });
      },
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [near]);

  const number = new Intl.NumberFormat(content.lang, { maximumFractionDigits: 0 });
  useScene({
    root,
    pieces: drawings?.pieces ?? null,
    reducedMotion,
    trips: { near: first?.kilometres ?? 0, far: second?.kilometres ?? 0 },
    write: (kilometres) => `${number.format(kilometres)} km`,
    lang: content.lang,
  });

  return (
    <section ref={root} id="field" aria-labelledby="field-title" className="field">
      <div className="field-track">
        <div className="field-scene" style={{ '--ems': content.text.ems } as CSSProperties}>
          <h2 id="field-title" className="field-title">
            {content.text.heading}
          </h2>
          <p className="field-lead text-lead">{content.text.lead}</p>
          <Country home={content.home} map={content.map} stops={content.stops} />
        </div>
      </div>
      <div className="field-stops">
        {content.stops.map((stop) => (
          <div key={stop.id} className="field-room">
            <Stop stop={stop} content={content} prints={reducedMotion ? null : (drawings?.prints ?? null)} />
          </div>
        ))}
      </div>
    </section>
  );
}
