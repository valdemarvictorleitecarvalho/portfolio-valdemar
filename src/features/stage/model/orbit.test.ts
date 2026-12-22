import { describe, expect, it } from 'vitest';
import { createSpin, orbitPose, stageGeometry } from './orbit';

const orbit = stageGeometry(1440, 900);
const [front, back] = [Math.PI / 2, -Math.PI / 2];

describe('orbitPose', () => {
  it('passes in front of the head below it, and behind the head above it', () => {
    expect(orbitPose(front, orbit)).toMatchObject({ inFront: true });
    expect(orbitPose(back, orbit)).toMatchObject({ inFront: false });
    expect(orbitPose(front, orbit).y).toBeGreaterThan(orbitPose(back, orbit).y);
  });

  it('brings sheets closer in front', () => {
    expect(orbitPose(front, orbit).z).toBeGreaterThan(orbitPose(back, orbit).z);
  });

  it('turns sheets along the curve, one way in front and the other way behind', () => {
    expect(orbitPose(front - 0.8, orbit).turn).toBeGreaterThan(20);
    expect(orbitPose(back + 0.8, orbit).turn).toBeLessThan(-20);
    expect(Math.abs(orbitPose(front, orbit).turn)).toBeLessThan(1);
  });

  it('never jumps, not even where a sheet goes from the front to the back', () => {
    const step = 0.01;
    for (let angle = 0; angle < Math.PI * 2; angle += step) {
      const [now, next] = [orbitPose(angle, orbit), orbitPose(angle + step, orbit)];
      expect(Math.abs(next.turn - now.turn)).toBeLessThan(3);
      expect(Math.hypot(next.x - now.x, next.y - now.y)).toBeLessThan(10);
    }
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
  it('turns slowly by itself, and waits while a sheet is being looked at', () => {
    const spin = createSpin();
    const start = spin.angle;
    spin.advance(1, { paused: false });
    const moved = spin.angle;
    expect(moved).toBeGreaterThan(start);
    spin.advance(1, { paused: true });
    expect(spin.angle).toBe(moved);
  });

  it('follows the hand while dragging, then slows down on its own', () => {
    const spin = createSpin();
    const start = spin.angle;
    spin.drag(100);
    const dragged = spin.angle - start;
    expect(Math.abs(dragged)).toBeGreaterThan(0.2);

    spin.advance(0.05, { paused: true });
    const first = Math.abs(spin.angle - start - dragged);
    const before = spin.angle;
    for (let i = 0; i < 60; i++) spin.advance(0.05, { paused: true });
    const settled = spin.angle;
    spin.advance(0.05, { paused: true });

    expect(first).toBeGreaterThan(0);
    expect(settled).not.toBe(before);
    expect(Math.abs(spin.angle - settled)).toBeLessThan(first / 100);
  });
});
