import { type CSSProperties, useState } from 'react';
import { Mark } from '@/shared/ui/mark';
import type { PracticeText } from '../model/practice-text';

/** An invented change with three things that a review has to catch. No line is longer than a phone. */
const DIFF = [
  { before: '  // src/domain/approve.ts', marked: '', after: '' },
  { before: '+ import { db } from ', marked: "'../infra/db'", after: ';' },
  { before: '+ const token = ', marked: "'ghp_x8Kd…'", after: ';' },
  { before: '+ export const approve = () => ', marked: 'true', after: ';' },
];

/** Where the commit stands among the gates, from 0, which is the first of them. */
const AT = { idle: -0.4, broken: 1, fixed: 4 } as const;

/** The review by a person, and the gates that a commit goes through before it. */
export function Review({ text }: Readonly<{ text: PracticeText['review'] }>) {
  const [found, setFound] = useState(0);
  const [sent, setSent] = useState<keyof typeof AT>('idle');
  const all = text.findings.length;
  const said = { idle: text.idle, broken: text.stopped, fixed: text.passed }[sent];

  const goOn = found === all ? text.again : text.next;
  return (
    <div className="review">
      <pre className="diff" translate="no">
        {DIFF.map(({ before, marked, after }, i) => (
          <span key={before}>
            {before}
            {marked && (
              <span className="diff-marked">
                {marked}
                <span data-off={i > found || undefined}>
                  <Mark kind="circle" />
                </span>
              </span>
            )}
            {after}
            {'\n'}
          </span>
        ))}
      </pre>
      <ol className="findings" aria-live="polite">
        {text.findings.map((finding, i) => (
          <li key={finding} data-off={i !== found - 1 || undefined}>
            {finding}
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="word press needs-script"
        onClick={() => setFound((found + 1) % (all + 1))}
      >
        {found === 0 ? text.start : goOn}
      </button>
      <div className="gates" style={{ '--at': AT[sent] } as CSSProperties}>
        <span className="gates-commit" aria-hidden="true" />
        <ol>
          {text.gates.map((gate) => (
            <li key={gate}>{gate}</li>
          ))}
        </ol>
      </div>
      <p className="choices needs-script">
        <button type="button" className="word press" onClick={() => setSent('broken')}>
          {text.broken}
        </button>
        <button type="button" className="word word-quiet press" onClick={() => setSent('fixed')}>
          {text.fixed}
        </button>
      </p>
      <p role="status" className="font-strong">
        {said}
      </p>
      {[text.stopped, text.passed].map((outcome) => (
        <p key={outcome} className="static-only">
          {outcome}
        </p>
      ))}
    </div>
  );
}
