import { useRef } from 'react';
import { usePen } from '@/shared/lib/pen';
import { coverDrawn } from '../model/vault';
import './vault.css';

/** The name of a part, under a cover that the scroll takes away. Without the pen there is only the name. */
export function CoveredName({ id, children }: Readonly<{ id: string; children: string }>) {
  const name = useRef<HTMLHeadingElement>(null);
  usePen(name, coverDrawn, (element) => ({
    paint: (amount) => element.style.setProperty('--covered', `${1 - amount}`),
    finish: () => element.style.removeProperty('--covered'),
  }));
  return (
    <h2 ref={name} id={id} className="covered-name">
      {children}
    </h2>
  );
}
