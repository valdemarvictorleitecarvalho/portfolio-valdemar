import { type CSSProperties, useRef } from 'react';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import type { FieldContent } from '../index.server';

/**
 * The trips as a dimension line, to scale and with the west on the left. It is drawn from home to both sides. The
 * same distances are written next to each place, so screen readers do not need it.
 */
export function Route({ home, stops }: Pick<FieldContent, 'home' | 'stops'>) {
  const root = useRef<HTMLDivElement>(null);
  usePen(root, drawnAcross, (element) => {
    const legs = [...element.querySelectorAll<HTMLElement>('.route-leg')];
    return {
      paint(amount) {
        for (const leg of legs) leg.style.transform = `scaleX(${amount})`;
      },
      finish() {
        for (const leg of legs) leg.removeAttribute('style');
      },
    };
  });
  const [west, east] = stops;

  return (
    <div ref={root} className="route" style={{ '--home': home.at } as CSSProperties} aria-hidden="true">
      <span className="route-leg" data-side="west" />
      <span className="route-leg" data-side="east" />
      <span className="route-city" data-side="west">
        {west?.name}
      </span>
      <span className="route-city" data-side="home">
        {home.name}
      </span>
      <span className="route-far" data-side="west">
        {west?.far}
      </span>
      <span className="route-far" data-side="east">
        {east?.name}, {east?.far}
      </span>
    </div>
  );
}
