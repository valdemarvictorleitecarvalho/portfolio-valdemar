import { describe, expect, it } from 'vitest';
import { FINISHED, imagined, type Moment, momentOf, SCREENS_ALONE } from './moments';

const viewport = 900;
/** The section on a computer: a screen for the name, the first place, the trip, and the second place. */
const at = (screens: number) => {
  const top = -screens * viewport;
  return momentOf({
    viewport,
    top,
    first: { top: top + 1.7 * viewport, bottom: top + 2.8 * viewport },
    second: { top: top + 3.4 * viewport },
  });
};
const all = Array.from({ length: 120 }, (_, i) => at(i * 0.03));
const start: Moment = { settled: 0, written: 0, lens: 0, near: 0, far: 0 };

describe('momentOf', () => {
  it('starts with nothing but the name, in its place', () => {
    expect(at(0)).toEqual(start);
  });

  it('writes the country before the lens opens', () => {
    for (const { lens, written } of all) if (lens > 0.3) expect(written).toBeGreaterThan(0.6);
  });

  it('never draws the second trip under the lens', () => {
    for (const { lens, far } of all) if (far > 0.1) expect(lens).toBeLessThan(0.25);
  });

  it('ends with both trips drawn', () => {
    expect(at(3.5)).toEqual({ ...FINISHED, lens: 0 });
  });

  it('only goes forward, except for the lens', () => {
    for (const name of ['settled', 'written', 'near', 'far'] as const) {
      const values = all.map((moment) => moment[name]);
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });

  it('finishes before it leaves the screen where it is alone', () => {
    const top = -(SCREENS_ALONE - 1) * viewport;
    expect(momentOf({ viewport, top, ...imagined(top, viewport) })).toEqual({ ...FINISHED, lens: 0 });
    expect(momentOf({ viewport, top: 0, ...imagined(0, viewport) })).toEqual(start);
  });
});
