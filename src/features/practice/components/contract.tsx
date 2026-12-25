import { useRef } from 'react';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import type { PracticeText } from '../model/practice-text';
import { Struck } from './struck';

/** Words between backticks are written as code. */
const withCode = (text: string) =>
  text.split('`').map((part, i) =>
    i % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the parts of a sentence never change order
      <code key={i} translate="no">
        {part}
      </code>
    ) : (
      part
    ),
  );

/** The contract between the two sides, and what became of each thing that was proposed for it. */
export function Contract({ text }: Readonly<{ text: PracticeText['contract'] }>) {
  const list = useRef<HTMLUListElement>(null);
  usePen(list, drawnAcross, (element) => ({
    paint: (amount) => element.style.setProperty('--drawn', `${amount}`),
    finish: () => element.style.removeProperty('--drawn'),
  }));
  return (
    <div className="contract">
      <p className="contract-sides">
        <strong>{text.front}</strong>
        <svg viewBox="0 0 140 160" aria-hidden="true">
          <path d="M10 2H100L130 32V158H10ZM100 2V32H130M32 62H96M32 86H108M32 110H80" />
        </svg>
        <strong>{text.back}</strong>
      </p>
      <ul ref={list} className="contract-points">
        {text.points.map(({ said, answer, accepted }) => (
          <li key={said}>
            <strong>{accepted ? withCode(said) : <Struck text={said} />}</strong>
            <p>{answer}</p>
          </li>
        ))}
      </ul>
      <p className="text-muted">{text.note}</p>
    </div>
  );
}
