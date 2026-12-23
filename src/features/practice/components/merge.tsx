import { useRef } from 'react';
import { useReducedMotion } from '@/shared/lib/motion';
import { useHold } from '../hooks/use-hold';
import type { PracticeText } from '../model/practice-text';

type MergeProps = {
  text: PracticeText['merge'];
  /** Commits of the branch, with their messages in the format of Conventional Commits. */
  commits: readonly { message: string; done: boolean }[];
  merged: boolean;
  onMerge: () => void;
};

/** The branch with everything the visitor did above. It returns to the main one while the button is held. */
export function Merge({ text, commits, merged, onMerge }: MergeProps) {
  const drawing = useRef<HTMLDivElement>(null);
  const hold = useHold(drawing, onMerge);
  // The page is prerendered for less movement, so the short label is also the one without JavaScript.
  const pressed = useReducedMotion();
  return (
    <div ref={drawing} className="tree" data-merged={merged || undefined}>
      <svg className="tree-wide" viewBox="0 0 1000 140" preserveAspectRatio="none" aria-hidden="true">
        <path className="tree-main" d="M0 20H1000" />
        <path d="M40 20C90 20 90 120 140 120H700" />
      </svg>
      <svg
        className="tree-wide tree-back"
        viewBox="0 0 1000 140"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M700 120C760 120 760 20 820 20" />
      </svg>
      <span className="tree-tall">
        <svg viewBox="0 0 32 48" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0C0 30 30 18 30 48" />
        </svg>
        <i />
        <svg className="tree-back" viewBox="0 0 32 48" preserveAspectRatio="none" aria-hidden="true">
          <path d="M30 0C30 30 0 18 0 48" />
        </svg>
      </span>
      <ol translate="no">
        {commits.map(({ message, done }) => (
          <li key={message} data-done={done || undefined}>
            {message}
          </li>
        ))}
      </ol>
      <div className="tree-end">
        {merged ? (
          <p role="status" className="font-strong">
            {text.done}
          </p>
        ) : (
          <button type="button" className="word" {...hold}>
            {pressed ? text.action : text.hold}
          </button>
        )}
      </div>
    </div>
  );
}
