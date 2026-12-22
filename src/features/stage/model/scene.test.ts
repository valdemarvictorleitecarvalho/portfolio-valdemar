import { describe, expect, it } from 'vitest';
import { clearOf, gathering, sceneAt, stopOf, trackLength } from './scene';

const PROJECTS = 4;
const at = (scroll: number) => sceneAt(scroll, PROJECTS);

describe('sceneAt', () => {
  it('opens on the orbit, with every project still a drawing', () => {
    expect(at(0)).toEqual({
      staged: 0,
      focus: 0,
      intro: 1,
      reveal: [0, 0, 0, 0],
      text: [0, 0, 0, 0],
    });
  });

  it('shows one finished project at each stop, with only its own text', () => {
    for (let i = 0; i < PROJECTS; i++) {
      const scene = at(stopOf(i));
      expect(scene.staged).toBe(1);
      expect(scene.focus).toBe(i);
      expect(scene.intro).toBe(0);
      expect(scene.reveal[i]).toBe(1);
      expect(scene.text).toEqual([0, 1, 2, 3].map((other) => (other === i ? 1 : 0)));
    }
  });

  it('draws a project into its screen while it settles', () => {
    const halfway = at(stopOf(2) - 0.33).reveal[2] ?? 0;
    expect(halfway).toBeGreaterThan(0.2);
    expect(halfway).toBeLessThan(0.8);
  });

  it('never shows two texts at the same time', () => {
    for (let scroll = 0; scroll <= trackLength(PROJECTS); scroll += 0.01) {
      const visible = at(scroll).text.filter((opacity) => opacity > 0.05);
      expect(visible.length).toBeLessThanOrEqual(1);
    }
  });

  it('moves without jumps, so any scroll position is a valid picture', () => {
    const step = 0.005;
    for (let scroll = 0; scroll <= trackLength(PROJECTS); scroll += step) {
      const [now, next] = [at(scroll), at(scroll + step)];
      expect(Math.abs(next.focus - now.focus)).toBeLessThan(0.03);
      expect(Math.abs(next.staged - now.staged)).toBeLessThan(0.03);
    }
  });

  it('ends on the last project, which stays until the stage leaves', () => {
    const end = at(trackLength(PROJECTS));
    expect(end.focus).toBe(3);
    expect(end.text[3]).toBe(1);
  });
});

describe('gathering', () => {
  it('starts empty and ends complete, with the whole face there before the projects', () => {
    expect(gathering(1)).toEqual({ scatter: 1, orbiting: 0 });
    expect(gathering(0.4).orbiting).toBeLessThan(0.1);
    expect(gathering(0)).toEqual({ scatter: 0, orbiting: 1 });
    // Past the end, for example with a rubber band scroll.
    expect(gathering(-0.2)).toEqual({ scatter: 0, orbiting: 1 });
  });
});

describe('clearOf', () => {
  const text = { x: 0, y: 0, halfWidth: 100, halfHeight: 50 };
  const sheet = { x: 0, y: 0, halfWidth: 40, halfHeight: 20 };

  it('hides a sheet that would cover the text, and leaves the others alone', () => {
    expect(clearOf(text, sheet)).toBe(0);
    expect(clearOf(text, { ...sheet, x: 200 })).toBe(1);
    expect(clearOf(text, { ...sheet, y: -120 })).toBe(1);
  });

  it('fades on the way', () => {
    const near = clearOf(text, { ...sheet, x: 140 });
    expect(near).toBeGreaterThan(0);
    expect(near).toBeLessThan(1);
  });
});
