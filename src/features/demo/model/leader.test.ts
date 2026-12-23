import { describe, expect, it } from 'vitest';
import { leaderPath } from './leader';
import type { Layout, MarkKind } from './scene';

const kinds: MarkKind[] = ['lens', 'pen', 'cut', 'route'];
const layouts: Layout[] = ['wide', 'tall'];

describe.each(kinds.flatMap((kind) => layouts.map((layout) => [kind, layout] as const)))(
  '%s, %s',
  (kind, layout) => {
    it.each([
      [
        { x: 200, y: 60 },
        { x: 330, y: 300 },
      ],
      [
        { x: 200, y: 260 },
        { x: 330, y: 90 },
      ],
      [
        { x: 300, y: 40 },
        { x: 60, y: 200 },
      ],
      [
        { x: 200, y: 200 },
        { x: 330, y: 201 },
      ],
    ])('starts near the words %o and ends on the place %o', (start, end) => {
      const path = leaderPath(start, end, kind, layout, 358);
      expect(path).not.toMatch(/NaN|undefined/);
      const numbers = path.match(/-?[\d.]+/g)?.map(Number) ?? [];
      const last = path.match(/([HV])(-?[\d.]+)$/);
      if (last) expect(Number(last[2])).toBeCloseTo(last[1] === 'H' ? end.x : end.y, 0);
      else expect(numbers.slice(-2)).toEqual([end.x, end.y]);
    });
  },
);
