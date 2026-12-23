import { type CSSProperties, type ReactNode, useRef, useState } from 'react';
import { Link } from 'react-router';
import { homeAddress } from '@/config/locales';
import { useLocale } from '@/features/i18n';
import { drawnAcross, usePen } from '@/shared/lib/pen';
import { Mark } from '@/shared/ui/mark';
import type { PracticeText } from '../model/practice-text';
import type { Step } from '../model/test-run';
import { Conversation } from './conversation';
import { Merge } from './merge';
import { Port } from './port';
import { TestBench } from './test-bench';

/** What I do and why, next to the same thing working. */
function Reason({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="reason">
      <h3>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  );
}

/** How I work, told as one change: its test, its rule, its review and its merge. The red pen corrects all of it. */
export function Practice({ text }: { text: PracticeText }) {
  const { locale } = useLocale();
  const title = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<Step>('written');
  const [fixed, setFixed] = useState(false);
  const [merged, setMerged] = useState(false);
  usePen(title, drawnAcross, (element) => {
    const line = element.querySelector<SVGElement>('svg');
    return {
      paint: (amount) => line?.style.setProperty('clip-path', `inset(-50% ${(1 - amount) * 101}% -50% -1%)`),
      finish: () => line?.removeAttribute('style'),
    };
  });

  return (
    <section
      id="practice"
      aria-labelledby="practice-title"
      className="practice"
      style={{ '--ems': text.ems } as CSSProperties}
    >
      <h2 ref={title} id="practice-title" className="practice-title">
        {text.heading}
        <Mark kind="line" />
      </h2>
      <p className="max-w-prose text-lead">{text.lead}</p>
      <div className="act act-test">
        <Reason title={text.test.title} text={text.test.text} />
        <TestBench text={text.test} step={step} onStep={setStep} />
      </div>
      <div className="act act-port">
        <Reason title={text.port.title} text={text.port.text} />
        <Port text={text.port} />
      </div>
      <div className="act act-fix">
        <Reason title={text.autofix.title} text={text.autofix.text}>
          <p className="text-muted">{text.autofix.status}</p>
        </Reason>
        <Conversation text={text.autofix} fixed={fixed} onFixed={setFixed} />
      </div>
      <div className="act act-merge">
        <Merge
          text={text.merge}
          merged={merged}
          onMerge={() => setMerged(true)}
          commits={[
            { message: 'test: ask the reviewer to read the pull request', done: step === 'passed' },
            { message: 'feat: review a pull request with any tool', done: true },
            { message: 'docs: explain what startReview does', done: fixed },
          ]}
        />
        <Reason title={text.merge.title} text={text.merge.text}>
          <Link className="link" to={`${homeAddress(locale)}about-this-site/`}>
            {text.merge.proof}
          </Link>
        </Reason>
      </div>
    </section>
  );
}
