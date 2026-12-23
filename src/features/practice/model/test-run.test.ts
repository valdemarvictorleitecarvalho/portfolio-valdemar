import { describe, expect, it } from 'vitest';
import { advance, EXPECTED, runTest, type Step, TEST, VERSIONS, versionAt } from './test-run';

/** Runs the text that the page shows, as a browser would. */
function runShownCode(source: string) {
  const asked: string[] = [];
  const script = `${source.replace('export ', '')}
    const it = (_, body) => body();
    const fakeReviewer = () => ({ asked, analyze: (pullRequest) => asked.push(pullRequest) });
    ${TEST}`;
  new Function('asked', 'expect', script)(asked, expect);
}

describe('the test of the page', () => {
  it('fails before the code exists, and says why', () => {
    expect(runTest(VERSIONS[0]?.startReview ?? (() => {}))).toEqual({
      passed: false,
      problem: "expected [] to deeply equal ['PR 42']",
    });
  });

  it('passes with the finished code', () => {
    expect(runTest(VERSIONS[1]?.startReview ?? (() => {}))).toEqual({ passed: true });
  });

  it('fits a phone, and knows which line fails', () => {
    const lines = [TEST, ...VERSIONS.map(({ source }) => source)].flatMap((source) => source.split('\n'));
    expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(44);
    expect(TEST.split('\n')[EXPECTED.line]).toContain(EXPECTED.text);
  });

  it('shows the same code that it runs', () => {
    expect(() => runShownCode(VERSIONS[0]?.source ?? '')).toThrow();
    expect(() => runShownCode(VERSIONS[1]?.source ?? '')).not.toThrow();
  });
});

describe('advance', () => {
  it('goes from red to green and back to the start', () => {
    const steps: Step[] = ['written'];
    for (let i = 0; i < 4; i++) steps.push(advance(steps.at(-1) ?? 'written'));

    expect(steps).toEqual(['written', 'failed', 'coded', 'passed', 'written']);
    expect(steps.map(versionAt)).toEqual([0, 0, 1, 1, 0]);
  });
});
