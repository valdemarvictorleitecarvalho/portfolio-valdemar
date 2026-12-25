import { type ReactNode, useEffect, useRef } from 'react';
import { useReducedMotion } from '@/shared/lib/motion';
import { useHold } from '../hooks/use-hold';
import type { PracticeText } from '../model/practice-text';

type MergeProps = {
  text: PracticeText['merge'];
  merged: boolean;
  onMerge: () => void;
  /** What leads on from here. */
  children: ReactNode;
};

/** The end of the branch. It returns to the main one while the button is held. */
export function Merge({ text, merged, onMerge, children }: Readonly<MergeProps>) {
  const drawing = useRef<HTMLDivElement>(null);
  const hold = useHold(drawing, onMerge);
  const status = useRef<HTMLParagraphElement>(null);
  // The button leaves the page, so the focus goes to what took its place.
  useEffect(() => {
    if (merged) status.current?.focus({ preventScroll: true });
  }, [merged]);
  // The page is prerendered for less movement, so the short label is also the one without JavaScript.
  const reducedMotion = useReducedMotion();
  return (
    <div ref={drawing} className="tree" data-merged={merged || undefined}>
      <div className="tree-lines" aria-hidden="true">
        <svg viewBox="0 0 300 96" aria-hidden="true">
          <path d="M9.5 0C9.5 40 40 56 80 56H190" />
          <path className="tree-back" d="M210 56C250 56 250 94.5 290 94.5" />
          <circle className="tree-commit" cx="200" cy="56" r="8" />
        </svg>
      </div>
      <h3>{text.title}</h3>
      <div className="tree-end">
        {!merged && (
          <button type="button" className="word" {...hold}>
            {reducedMotion ? text.action : text.hold}
          </button>
        )}
        {/* Always there, or a screen reader may not notice what is written in it. */}
        <p ref={status} role="status" tabIndex={-1} className="font-strong">
          {merged && text.done}
        </p>
      </div>
      {children}
    </div>
  );
}
