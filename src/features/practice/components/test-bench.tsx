import type { CSSProperties } from 'react';
import type { PracticeText } from '../model/practice-text';
import { advance, EXPECTED, runTest, type Step, TEST, VERSIONS, versionAt } from '../model/test-run';
import { Code, type Correction } from './code';

type TestBenchProps = {
  text: PracticeText['test'];
  step: Step;
  onStep: (step: Step) => void;
};

/** Line of the function that is empty until the test asks for it, with the test and an empty line above. */
const BODY = TEST.split('\n').length + 2;

/** What the pen corrects at each step: the line that is missing, or the one that decided the test. */
const CORRECTIONS: Record<Step, Correction | undefined> = {
  written: { kind: 'caret', line: BODY },
  failed: { kind: 'circle', ...EXPECTED },
  coded: undefined,
  passed: { kind: 'tick', line: EXPECTED.line },
};

/** Lets the visitor go through one turn of test-driven development, in one file. The test really runs. */
export function TestBench({ text, step, onStep }: TestBenchProps) {
  const version = VERSIONS[versionAt(step)];
  const ran = step === 'failed' || step === 'passed';
  const result = ran && version ? runTest(version.startReview) : null;
  return (
    <div className="bench">
      <Code
        source={`${TEST}\n\n${version?.source}`}
        added={step === 'coded' ? [BODY] : []}
        correction={CORRECTIONS[step]}
      />
      <p
        role="status"
        className="bench-note"
        data-beside={ran ? undefined : ''}
        style={{ '--row': ran ? EXPECTED.line : BODY } as CSSProperties}
      >
        {result && !result.passed && (
          <span className="block font-code text-code" translate="no">
            {result.problem}
          </span>
        )}
        {text.notes[step]}
      </p>
      <button type="button" className="word press" onClick={() => onStep(advance(step))}>
        {text.actions[step]}
      </button>
    </div>
  );
}
