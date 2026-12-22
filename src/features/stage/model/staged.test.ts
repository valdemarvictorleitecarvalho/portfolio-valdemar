import { describe, expect, it } from 'vitest';
import { stageGeometry } from './orbit';
import { mixPoses, stagedPose } from './staged';

const desktop = stageGeometry(1440, 900);
const landscape = { kind: 'main', width: 640, height: 400 } as const;

describe('stagedPose', () => {
  it('puts the current project large and inside the screen, to the right of its text', () => {
    const pose = stagedPose(landscape, 0, desktop);
    const [half, x] = [(landscape.width * pose.scale) / 2, pose.x + 720];

    expect(landscape.width * pose.scale).toBeGreaterThan(700);
    expect(x - half).toBeGreaterThan(420);
    expect(x + half).toBeLessThan(1440);
    expect(pose.opacity).toBe(1);
  });

  it('keeps the previous project out of the way of the text, and lets the next one peek', () => {
    expect(stagedPose(landscape, -1, desktop).opacity).toBe(0);
    expect(stagedPose(landscape, 1, desktop).opacity).toBeGreaterThan(0);
    expect(stagedPose(landscape, 2, desktop).opacity).toBe(0);
  });

  it('fits a phone', () => {
    const pose = stagedPose(landscape, 0, stageGeometry(390, 844));
    expect(landscape.width * pose.scale).toBeLessThan(390);
  });
});

describe('mixPoses', () => {
  it('goes from one pose to the other', () => {
    const from = { x: 0, y: 0, z: 0, turn: 0, roll: 10, scale: 1, opacity: 1 };
    const to = { x: 100, y: -50, z: 20, turn: 40, roll: 0, scale: 2, opacity: 0 };

    expect(mixPoses(from, to, 0)).toEqual(from);
    expect(mixPoses(from, to, 1)).toEqual(to);
    expect(mixPoses(from, to, 0.5)).toEqual({
      x: 50,
      y: -25,
      z: 10,
      turn: 20,
      roll: 5,
      scale: 1.5,
      opacity: 0.5,
    });
  });
});
