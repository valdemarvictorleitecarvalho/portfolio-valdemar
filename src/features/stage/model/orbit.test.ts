import { describe, expect, it } from 'vitest';
import { createSpin, orbitOrder, orbitPose, stageGeometry } from './orbit';

const orbit = stageGeometry(1440, 900);
const [front, back] = [Math.PI / 2, -Math.PI / 2];
const place = (angle: number) => orbitPose(angle, false, orbit);

describe('orbitPose', () => {
  it('passes in front of the head below it, and behind the head above it', () => {
    expect(place(front)).toMatchObject({ inFront: true });
    expect(place(back)).toMatchObject({ inFront: false });
    expect(place(front).y).toBeGreaterThan(place(back).y);
  });

  it('brings sheets closer in front', () => {
    expect(place(front).z).toBeGreaterThan(place(back).z);
  });

  it('turns sheets along the curve, one way in front and the other way behind', () => {
    expect(place(front - 0.8).turn).toBeGreaterThan(20);
    expect(place(back + 0.8).turn).toBeLessThan(-20);
    expect(Math.abs(place(front).turn)).toBeLessThan(1);
  });

  it('never jumps, not even where a sheet goes from the front to the back', () => {
    const step = 0.01;
    for (let angle = 0; angle < Math.PI * 2; angle += step) {
      const [now, next] = [place(angle), place(angle + step)];
      expect(Math.abs(next.turn - now.turn)).toBeLessThan(3);
      expect(Math.hypot(next.x - now.x, next.y - now.y)).toBeLessThan(10);
    }
  });
});

describe('orbitOrder', () => {
  it('spreads the screens of a project, so its neighbours are other projects', () => {
    const order = orbitOrder([3, 2, 3, 4]);

    expect(order).toHaveLength(12);
    expect(new Set(order.map(({ project, screen }) => `${project}.${screen}`)).size).toBe(12);
    expect(order.slice(0, 4).map(({ project }) => project)).toEqual([0, 1, 2, 3]);
    order.forEach(({ project }, i) => {
      expect(project).not.toBe(order[(i + 1) % order.length]?.project);
    });
  });
});

describe('stageGeometry', () => {
  it('keeps the whole orbit on a wide screen and lets it run off a phone', () => {
    expect(orbit.radiusX * 2).toBeLessThan(1440);
    const phone = stageGeometry(390, 844);
    expect(phone.radiusX * 2).toBeGreaterThan(390);
  });
});

describe('createSpin', () => {
  const run = (
    spin: ReturnType<typeof createSpin>,
    seconds: number,
    options: { paused: boolean; held?: boolean },
  ) => {
    const start = spin.angle;
    for (let time = 0; time < seconds; time += 1 / 60) spin.advance(1 / 60, options);
    return Math.abs(spin.angle - start);
  };

  it('turns slowly by itself, and waits while a sheet is being looked at', () => {
    const spin = createSpin();
    expect(run(spin, 1, { paused: false })).toBeGreaterThan(0.05);
    expect(run(spin, 1, { paused: true })).toBe(0);
  });

  it('glides a little after a throw, less than the way to the second sheet', () => {
    const spin = createSpin();
    spin.drag(200);

    const glide = run(spin, 3, { paused: false }) - 0.085 * 3;
    expect(glide).toBeGreaterThan(0.1);
    expect(glide).toBeLessThan((Math.PI * 2 * 2) / 12);
  });

  it('brakes as soon as the pointer is on a sheet, so the sheet stays under it', () => {
    const spin = createSpin();
    spin.drag(200);

    expect(run(spin, 1, { paused: true })).toBeLessThan(0.2);
  });

  it('does not move at all while a sheet is pressed', () => {
    const spin = createSpin();
    spin.drag(200);

    expect(run(spin, 0.2, { paused: true, held: true })).toBe(0);
  });
});
