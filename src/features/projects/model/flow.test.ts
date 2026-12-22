import { describe, expect, it } from 'vitest';
import { FORMATS, layOut, lineBetween, linksOf } from './flow';

const nodes = [
  { id: 'app', at: [0, 1] },
  { id: 'rules', at: [1, 1], core: true },
  { id: 'clock', at: [0, 0] },
  { id: 'github', at: [2, 1] },
] as const;

describe('layOut', () => {
  it.each(['wide', 'tall'] as const)(
    'keeps every node inside the %s drawing, without touching another',
    (format) => {
      const { boxes, height } = layOut(nodes, format);
      for (const box of boxes) {
        expect(box.x - box.halfWidth).toBeGreaterThanOrEqual(0);
        expect(box.x + box.halfWidth).toBeLessThanOrEqual(FORMATS[format].width);
        expect(box.y + box.halfHeight).toBeLessThanOrEqual(height);
        for (const other of boxes) {
          if (other === box) continue;
          const apart =
            Math.abs(other.x - box.x) >= box.halfWidth + other.halfWidth ||
            Math.abs(other.y - box.y) >= box.halfHeight + other.halfHeight;
          expect(apart, `${box.id} and ${other.id}`).toBe(true);
        }
      }
    },
  );
});

describe('lineBetween', () => {
  it('goes from edge to edge', () => {
    const { boxes } = layOut(nodes, 'wide');
    const [app, rules] = boxes;
    if (!app || !rules) throw new Error('Missing nodes');
    const line = lineBetween(app, rules);

    expect(line.x1).toBeCloseTo(app.x + app.halfWidth);
    expect(line.x2).toBeCloseTo(rules.x - 50);
    expect(line.y1).toBe(line.y2);
  });
});

describe('linksOf', () => {
  it('draws a connection once, whichever way things go through it', () => {
    const scenarios = [
      { steps: [{ from: 'app', to: 'rules' }] },
      {
        steps: [
          { from: 'rules', to: 'app', lost: true },
          { from: 'rules', to: 'github' },
        ],
      },
    ];
    expect(linksOf(scenarios)).toEqual([
      { from: 'app', to: 'rules' },
      { from: 'rules', to: 'github' },
    ]);
  });
});
