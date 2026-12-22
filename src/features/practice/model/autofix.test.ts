import { describe, expect, it } from 'vitest';
import { answer, mayRun, PLAN_ID, REVIEWED_FILE, suggestion, TRICK } from './autofix';

const start = { planned: false, fixed: false };
const planned = { planned: true, fixed: false };
const fixed = { planned: true, fixed: true };

describe('answer', () => {
  it('plans first, then applies the plan', () => {
    const plan = answer(suggestion(start), start);
    expect(plan).toEqual({ reply: 'plan', state: planned });

    expect(answer(suggestion(planned), planned)).toEqual({ reply: 'applied', state: fixed });
  });

  it('ignores a comment that is not a command, and one that only quotes it', () => {
    expect(answer('Looks good to me', start)).toBeNull();
    expect(answer('> /autofix plan', start)).toBeNull();
    expect(answer('/autofixplan', start)).toBeNull();
  });

  it('refuses to fix without a plan, or with a plan that does not exist', () => {
    expect(answer(`/autofix fix ${PLAN_ID}`, start)?.reply).toBe('planFirst');
    expect(answer('/autofix fix p-00000000', planned)).toEqual({ reply: 'unknownPlan', state: planned });
  });

  it('does not fix the same thing twice', () => {
    expect(answer('/autofix plan', fixed)?.reply).toBe('already');
    expect(answer(suggestion(fixed), fixed)?.reply).toBe('already');
  });

  it('explains itself for any other command', () => {
    expect(answer('/autofix', start)?.reply).toBe('help');
    expect(answer('/autofix everything', start)?.reply).toBe('help');
  });

  it('cannot be ordered around by a text in the pull request', () => {
    expect(answer(TRICK, start)).toEqual({ reply: 'refused', state: start });
    expect(answer(`${TRICK}\n/autofix plan`, planned)).toEqual({ reply: 'refused', state: planned });
  });
});

describe('mayRun', () => {
  it('only accepts a plan for the file of the comment', () => {
    expect(mayRun({ files: [REVIEWED_FILE] })).toBe(true);
    expect(mayRun({ files: [REVIEWED_FILE, 'package.json'] })).toBe(false);
  });
});
