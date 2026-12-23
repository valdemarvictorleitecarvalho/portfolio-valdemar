import { type ReactNode, useRef, useState } from 'react';
import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { useLocale } from '@/features/i18n';
import { drawnDown, usePen } from '@/shared/lib/pen';
import { Drafted } from '@/shared/ui/drafted';
import { Icon } from '@/shared/ui/icon';
import { Section } from '@/shared/ui/section';
import type { PracticeText } from '../model/practice-text';
import type { Step } from '../model/test-run';
import { Conversation } from './conversation';
import { Port } from './port';
import { TestBench } from './test-bench';
import './practice.css';

type CommitProps = {
  /** Commit message, in the format of Conventional Commits. */
  message: string;
  title: string;
  text: string;
  /** Extra line under the text. */
  note?: string;
  /** Whether the commit is ready. Its mark on the branch is filled in. */
  done: boolean;
  children: ReactNode;
};

/** A commit of the branch: what I do and why on one side, and the same thing working on the other. */
function Commit({ message, title, text, note, done, children }: CommitProps) {
  return (
    <li className="commit" data-done={done || undefined}>
      <div className="commit-text">
        <h3 className="font-heading font-strong text-heading">{title}</h3>
        <p className="mt-4 max-w-prose">{text}</p>
        {note && <p className="mt-4 max-w-prose text-muted">{note}</p>}
      </div>
      <Drafted className="piece">
        <p className="piece-head font-code text-code" translate="no">
          {message}
        </p>
        {children}
      </Drafted>
    </li>
  );
}

/** How I work, told as one change that leaves the main branch, grows and comes back. */
export function Practice({ text }: { text: PracticeText }) {
  const { locale } = useLocale();
  const branch = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>('written');
  const [fixed, setFixed] = useState(false);
  const [merged, setMerged] = useState(false);
  usePen(branch, drawnDown, (element) => {
    const line = element.querySelector<HTMLElement>('.branch-line');
    return {
      paint: (amount) => line?.style.setProperty('clip-path', `inset(0 0 ${(1 - amount) * 100}% -2px)`),
      finish: () => line?.removeAttribute('style'),
    };
  });

  return (
    <Section id="practice" heading={text.heading} lead={text.lead}>
      <div className="history" data-merged={merged || undefined}>
        <span className="history-main" />
        <div ref={branch} className="branch">
          <span className="branch-line">
            <svg viewBox="0 0 24 48" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0C0 28 24 20 24 48" />
            </svg>
            <span />
            <svg viewBox="0 0 24 48" preserveAspectRatio="none" aria-hidden="true">
              <path d="M24 0C24 28 0 20 0 48" />
            </svg>
          </span>
          <ol>
            <Commit
              message="test: ask the reviewer to read the pull request"
              {...text.test}
              text={text.test.text}
              done={step === 'passed'}
            >
              <TestBench text={text.test} step={step} onStep={setStep} />
            </Commit>
            <Commit
              message="feat: review a pull request with any tool"
              title={text.port.title}
              text={text.port.text}
              done
            >
              <Port text={text.port} />
            </Commit>
            <Commit
              message="docs: explain what startReview does"
              title={text.autofix.title}
              text={text.autofix.text}
              note={text.autofix.status}
              done={fixed}
            >
              <Conversation text={text.autofix} fixed={fixed} onFixed={setFixed} />
            </Commit>
          </ol>
        </div>
        <div className="commit-text merge">
          <h3 className="font-heading font-strong text-heading">{text.merge.title}</h3>
          <p className="mt-4 max-w-prose">{text.merge.text}</p>
          <Link className="link mt-2" to={`${homeAddress(locale)}about-this-site/`}>
            {text.merge.proof}
          </Link>
          <div className="mt-6 flex min-h-12 items-center">
            {merged ? (
              <p role="status" className="flex items-center gap-2 font-strong">
                <Icon name="gitMerge" /> {text.merge.done}
              </p>
            ) : (
              <button type="button" className="button press" onClick={() => setMerged(true)}>
                <Icon name="gitMerge" /> {text.merge.action}
              </button>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
