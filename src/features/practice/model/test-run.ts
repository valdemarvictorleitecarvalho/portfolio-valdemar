/** What a rule needs from an AI reviewer. Any tool that can do this fits. */
export type Reviewer = { analyze: (pullRequest: string) => void };

type StartReview = (pullRequest: string, reviewer: Reviewer) => void;

/**
 * The test on the page, word by word. `runTest` does the same thing. No line has more than 44 letters, so that the
 * whole file can be large even on a phone.
 */
export const TEST = `it('asks a reviewer to read the PR', () => {
  const reviewer = fakeReviewer();
  startReview('PR 42', reviewer);
  expect(reviewer.asked).toEqual(['PR 42']);
});`;

/** The part of the test that fails, and the line it is on. */
export const EXPECTED = { line: 3, text: "['PR 42']" };

/**
 * The two versions of the code: before the test asks for it, and after. The empty line is where the pen will write.
 * A test checks that the text tells the truth.
 */
export const VERSIONS: readonly { source: string; startReview: StartReview }[] = [
  {
    source: `export function startReview(pr, reviewer) {

}`,
    startReview: () => {},
  },
  {
    source: `export function startReview(pr, reviewer) {
  reviewer.analyze(pr);
}`,
    startReview: (pullRequest, reviewer) => {
      reviewer.analyze(pullRequest);
    },
  },
];

/** What the test runner says. `problem` is in English in every language, as in a real terminal. */
export type TestResult = { passed: true } | { passed: false; problem: string };

const show = (list: string[]) => `[${list.map((item) => `'${item}'`).join(', ')}]`;

/** Runs the test of the page for real, against one version of the code. */
export function runTest(startReview: StartReview): TestResult {
  const asked: string[] = [];
  const expected = ['PR 42'];
  startReview('PR 42', { analyze: (pullRequest) => asked.push(pullRequest) });
  return show(asked) === show(expected)
    ? { passed: true }
    : { passed: false, problem: `expected ${show(asked)} to deeply equal ${show(expected)}` };
}

/** Where the visitor is in the cycle: the test exists, it failed, the code was written, it passed. */
export type Step = 'written' | 'failed' | 'coded' | 'passed';

/** The next step of the cycle. Whether the test passes is decided by running it, never by the step. */
export function advance(step: Step): Step {
  if (step === 'failed') return 'coded';
  if (step === 'passed') return 'written';
  const version = VERSIONS[step === 'coded' ? 1 : 0];
  return version && runTest(version.startReview).passed ? 'passed' : 'failed';
}

/** Version of the code on screen at a step. */
export const versionAt = (step: Step) => (step === 'written' || step === 'failed' ? 0 : 1);
