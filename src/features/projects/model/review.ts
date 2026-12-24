/** What a line of the pull request turns out to be for one tool. A healthy line it left alone has nothing. */
export type Mark = 'found' | 'passed' | 'noise' | undefined;

/** The step shown when the reader is `progress` of the way through the stage, from 0 to 1. */
export const stepAt = (progress: number, count: number): number =>
  Math.min(count - 1, Math.max(0, Math.floor(progress * count)));

/** The mark on each line. `found` and `noise` are positions of lines. */
export const marksOf = (
  code: readonly { defect?: string }[],
  tool: { found: readonly number[]; noise: readonly number[] },
): Mark[] =>
  code.map(({ defect }, i) => {
    if (defect) return tool.found.includes(i) ? 'found' : 'passed';
    return tool.noise.includes(i) ? 'noise' : undefined;
  });
