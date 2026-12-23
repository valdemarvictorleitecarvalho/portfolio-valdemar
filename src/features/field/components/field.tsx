import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/shared/lib/motion';
import { useNear } from '@/shared/lib/near';
import { Section } from '@/shared/ui/section';
import type { prints } from '../data/prints.generated';
import type { FieldContent } from '../index.server';
import { Route } from './route';
import { Stop } from './stop';
import './field.css';

/** Where the work took Valdemar: a line to scale, and what he saw in each place. */
export function Field({ content }: { content: FieldContent }) {
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const near = useNear(root, !reducedMotion);
  const [written, setWritten] = useState<typeof prints | null>(null);

  useEffect(() => {
    if (!near) return;
    let gone = false;
    // Without the characters the pen goes over blank paper, and the photos appear all the same.
    import('../data/prints.generated').then(
      (loaded) => {
        if (!gone) setWritten(loaded.prints);
      },
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [near]);

  return (
    <Section id="field" heading={content.text.heading} lead={content.text.lead}>
      <div ref={root}>
        <Route home={content.home} stops={content.stops} />
        <div className="field-stops">
          {content.stops.map((stop) => (
            <Stop key={stop.id} stop={stop} content={content} prints={reducedMotion ? null : written} />
          ))}
        </div>
      </div>
    </Section>
  );
}
