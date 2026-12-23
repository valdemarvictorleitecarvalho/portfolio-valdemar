import { expect, it } from 'vitest';
import { createTurns } from './turns';

it('lets one move at a time, and the next one when it ends or leaves the screen', () => {
  const turns = createTurns();
  const [first, second] = [{}, {}];
  expect(turns.take(first)).toBe(true);
  expect(turns.take(second)).toBe(false);
  expect(turns.take(first)).toBe(true);

  turns.leave(second);
  expect(turns.take(second)).toBe(false);
  turns.leave(first);
  expect(turns.take(second)).toBe(true);

  turns.interrupt(first);
  expect(turns.take(second)).toBe(false);
});
