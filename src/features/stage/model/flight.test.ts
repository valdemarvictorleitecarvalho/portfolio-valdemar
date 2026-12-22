import { describe, expect, it } from 'vitest';
import { createFlight } from './flight';
import { sceneAt, stopOf } from './scene';
import type { VisiblePose } from './staged';

const PROJECTS = 4;
const pose = (x: number, opacity = 1): VisiblePose => ({
  x,
  y: 0,
  z: 0,
  turn: 0,
  roll: 0,
  width: 200,
  opacity,
});
const picture = (scroll: number, ...poses: VisiblePose[]) => ({ scene: sceneAt(scroll, PROJECTS), poses });

describe('createFlight', () => {
  it('leaves normal scrolling alone', () => {
    const flight = createFlight();
    flight.frame(0, 0, picture(0, pose(0)));

    const next = picture(0.1, pose(30));
    expect(flight.frame(16, 0.1, next)).toEqual(next);
  });

  it('follows a hard turn of the wheel instead of flying', () => {
    const flight = createFlight();
    flight.frame(0, 0.8, picture(0.8, pose(300)));

    const next = picture(0, pose(0));
    expect(flight.frame(16, 0, next)).toEqual(next);
  });

  it('goes straight to a far project, and never shows the ones in between', () => {
    const flight = createFlight();
    flight.frame(0, 0, picture(0, pose(0)));

    const end = picture(stopOf(3), pose(400));
    for (let now = 16; now < 1000; now += 16) {
      const { scene } = flight.frame(now, stopOf(3), end);
      expect(scene.text.slice(0, 3)).toEqual([0, 0, 0]);
    }
    expect(flight.frame(1100, stopOf(3), end)).toEqual(end);
  });

  it('moves without a jump at the start', () => {
    const flight = createFlight();
    flight.frame(0, 0, picture(0, pose(0)));

    const { poses, scene } = flight.frame(16, stopOf(2), picture(stopOf(2), pose(400)));
    expect(poses[0]?.x).toBeLessThan(10);
    expect(scene.staged).toBeLessThan(0.05);
  });

  it('brings the text only after the previous one has left', () => {
    const flight = createFlight();
    flight.frame(0, stopOf(0), picture(stopOf(0), pose(0)));
    const end = picture(stopOf(2), pose(0));

    for (let now = 16; now < 1000; now += 8) {
      const visible = flight.frame(now, stopOf(2), end).scene.text.filter((opacity) => opacity > 0.05);
      expect(visible.length).toBeLessThanOrEqual(1);
    }
  });

  it('can be asked for without scrolling, when a sheet takes the place of another', () => {
    const flight = createFlight();
    flight.frame(0, 1.3, picture(1.3, pose(0)));

    const { poses } = flight.frame(16, 1.3, picture(1.3, pose(500)), true);
    expect(poses[0]?.x).toBeLessThan(10);
  });
});
