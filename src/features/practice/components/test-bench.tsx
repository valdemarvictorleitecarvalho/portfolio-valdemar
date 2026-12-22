import { Icon } from '@/shared/ui/icon';
import type { PracticeText } from '../model/practice-text';
import { advance, runTest, type Step, TEST, VERSIONS, versionAt } from '../model/test-run';
import { Code } from './code';

type TestBenchProps = {
  text: PracticeText['test'];
  step: Step;
  onStep: (step: Step) => void;
};

/** Lets the visitor go through one turn of test-driven development. The test really runs. */
export function TestBench({ text, step, onStep }: TestBenchProps) {
  const version = VERSIONS[versionAt(step)];
  const ran = step === 'failed' || step === 'passed';
  const result = ran && version ? runTest(version.startReview) : null;
  return (
    <>
      <Code file="start-review.test.ts" source={TEST} />
      <Code
        file="start-review.ts"
        source={version?.source ?? ''}
        added={step === 'coded' ? [1] : []}
        room={3}
      />
      <div className="piece-foot">
        <p role="status" className="min-w-0 flex-1" data-result={result ? step : undefined}>
          {result && !result.passed && (
            <span className="block break-words font-code text-code" translate="no">
              <Icon name="x" /> {result.problem}
            </span>
          )}
          {result?.passed && <Icon name="check" />} {text.notes[step]}
        </p>
        <button type="button" className="button press" onClick={() => onStep(advance(step))}>
          {text.actions[step]}
        </button>
      </div>
    </>
  );
}
