import { useRef } from 'react';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import type { PracticeText } from '../model/practice-text';
import { Struck } from './struck';

/** What was chosen next to what was refused, which the pen crosses out as it comes into view. */
export function Decisions({ text }: Readonly<{ text: PracticeText['decisions'] }>) {
  const list = useRef<HTMLUListElement>(null);
  usePen(list, drawnAcross, (element) => ({
    paint: (amount) => element.style.setProperty('--drawn', `${amount}`),
    finish: () => element.style.removeProperty('--drawn'),
  }));
  return (
    <ul ref={list} className="decisions">
      {text.items.map(({ chosen, rejected, why }) => (
        <li key={chosen}>
          <strong>{chosen}</strong>
          <p className="decision-refused">
            <span className="sr-only">{text.refused} </span>
            <Struck text={rejected} />
          </p>
          <p className="decision-why">{why}</p>
        </li>
      ))}
    </ul>
  );
}
