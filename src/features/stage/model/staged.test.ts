import { describe, expect, it } from 'vitest';
import { stageGeometry } from './orbit';
import { mixPoses, stagedPose } from './staged';

const desktop = stageGeometry(1440, 900);
const phone = stageGeometry(390, 844);
/** Edges of a sheet on screen, leaving out its small turn. */
const edges = (slot: number, upright: boolean, stage = desktop) => {
  const pose = stagedPose({ slot, upright, ratio: upright ? 390 / 844 : 1.6 }, 0, stage);
  const [x, y, height] = [
    pose.x + stage.width / 2,
    pose.y + stage.height / 2,
    pose.width / (upright ? 390 / 844 : 1.6),
  ];
  return {
    left: x - pose.width / 2,
    right: x + pose.width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
    pose,
  };
};
/** Corner of the text: 48px from the left, 416px wide, and up to 330px tall. */
const text = { right: 48 + 416, top: 900 - 48 - 330 };

describe('stagedPose on a phone lying down', () => {
  const lying = stageGeometry(844, 390);

  it.each([false, true])(
    'keeps every screen on the right half, where no text is (phone screens: %s)',
    (upright) => {
      for (const slot of upright ? [0, 1, 2, 3] : [0, 1, 2]) {
        const { left, right } = edges(slot, upright, lying);
        expect(left).toBeGreaterThanOrEqual(lying.width / 2);
        expect(right).toBeLessThanOrEqual(lying.width);
      }
    },
  );
});

describe('stagedPose', () => {
  it('puts the main screen large, inside the stage and to the right of the text', () => {
    const { left, right, pose } = edges(0, false);

    expect(pose.width).toBeGreaterThan(700);
    expect(left).toBeGreaterThan(text.right - 40);
    expect(right).toBeLessThan(1440);
    expect(pose.opacity).toBe(1);
  });

  it.each([false, true])('keeps every screen away from the text (phone screens: %s)', (upright) => {
    for (const slot of upright ? [0, 1, 2, 3] : [0, 1, 2]) {
      const { left, bottom } = edges(slot, upright);
      expect(left > text.right - 40 || bottom < text.top).toBe(true);
    }
  });

  it('hides the previous project and lets the next one peek', () => {
    const at = (distance: number) =>
      stagedPose({ slot: 0, upright: false, ratio: 1.6 }, distance, desktop).opacity;

    expect(at(-1)).toBe(0);
    expect(at(1)).toBeGreaterThan(0);
    expect(at(2)).toBe(0);
  });

  it('fits a phone', () => {
    expect(edges(0, false, phone).pose.width).toBeLessThan(390);
    expect(edges(0, true, phone).bottom).toBeLessThan(844 * 0.68);
  });
});

describe('mixPoses', () => {
  it('goes from one pose to the other', () => {
    const from = { x: 0, y: 0, z: 0, turn: 0, roll: 10, width: 100, opacity: 1 };
    const to = { x: 100, y: -50, z: 20, turn: 40, roll: 0, width: 200, opacity: 0 };

    expect(mixPoses(from, to, 0)).toEqual(from);
    expect(mixPoses(from, to, 1)).toEqual(to);
    expect(mixPoses(from, to, 0.5)).toEqual({
      x: 50,
      y: -25,
      z: 10,
      turn: 20,
      roll: 5,
      width: 150,
      opacity: 0.5,
    });
  });
});
