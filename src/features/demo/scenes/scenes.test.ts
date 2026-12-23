import { describe, expect, it } from 'vitest';
import type { Point } from '@/shared/lib/projection';
import type { Layout, Scene } from '../model/scene';
import type { Rect } from '../model/states';
import * as dataPortal from './data-portal/score';
import * as ockhamlink from './ockhamlink/score';
import * as tiabete from './tiabete/score';
import * as vsentinel from './vsentinel/score';

const all: [project: string, layout: Layout, scene: Scene, margin: (now: number) => number][] = [
  ['vsentinel', 'wide', vsentinel.scenes.wide, () => 292],
  ['vsentinel', 'tall', vsentinel.scenes.tall, () => 0],
  ['ockhamlink', 'wide', ockhamlink.scenes.wide, () => 292],
  ['ockhamlink', 'tall', ockhamlink.scenes.tall, () => 0],
  ['data-portal', 'wide', dataPortal.scenes.wide, () => 292],
  ['data-portal', 'tall', dataPortal.scenes.tall, () => 0],
  ['tiabete', 'wide', tiabete.scenes.wide, () => 0],
  ['tiabete', 'tall', tiabete.scenes.tall, () => 0],
];

const inside = ([x, y, width, height]: Rect, size: Scene['size'], left = 0) =>
  x >= left && y >= 0 && x + width <= size.width && y + height <= size.height;
const onStage = ({ x, y }: Point, { width, height }: Scene['size']) =>
  x >= 0 && x <= width && y >= 0 && y <= height;

describe.each(all)('the demonstration of %s, %s', (_, layout, { size, score, spots, notes }, marginAt) => {
  const { duration, steps, presses } = score;

  it('takes from 20 to 25 seconds, with its steps and presses in order (R1)', () => {
    expect(duration).toBeGreaterThanOrEqual(20);
    expect(duration).toBeLessThanOrEqual(25);
    expect(steps[0]).toBe(0);
    for (const times of [steps, presses.map(({ at }) => at)])
      expect(times).toEqual([...times].sort((a, b) => a - b));
    for (const [i, { at, open }] of presses.entries()) {
      expect(open).toBeLessThan(at);
      expect(open).toBeGreaterThan(presses[i - 1]?.at ?? 0);
    }
  });

  it('shows the whole place to press while it waits for the visitor (CA5)', () => {
    expect(spots).toHaveLength(presses.length);
    for (const [i, { mark, area }] of spots.entries()) {
      const where = `press ${i} at ${mark.map(Math.round)}`;
      expect(inside(mark, size, marginAt(presses[i]?.open ?? 0)), where).toBe(true);
      // The place that answers can go a little beyond the window, but never out of reach.
      expect(area[2] * area[3], where).toBeGreaterThan(300);
    }
  });

  it('never has two explanations at once, and each points to a place on the stage (R4)', () => {
    for (const [i, { from, until, target }] of notes.entries()) {
      expect(until - from).toBeGreaterThan(1);
      expect(from).toBeGreaterThanOrEqual(notes[i - 1]?.until ?? 0);
      for (let now = from + 0.5; now < until; now += 0.1)
        expect(onStage(target(now), size), `${layout} note ${i} at ${now.toFixed(1)}`).toBe(true);
    }
  });
});
