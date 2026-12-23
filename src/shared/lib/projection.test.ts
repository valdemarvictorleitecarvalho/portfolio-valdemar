import { describe, expect, it } from 'vitest';
import {
  areaOnScreen,
  lensOnSheet,
  lensTouches,
  type Pose,
  project,
  transformOf,
  unproject,
} from './projection';

const flat: Pose = { x: 0, y: 0, z: 0, turn: 0, roll: 0, scale: 1 };
const tilted: Pose = { x: 320, y: -90, z: -140, turn: 38, roll: 7, scale: 0.4 };

describe('projection', () => {
  it('only moves and scales a sheet that faces the viewer', () => {
    expect(project({ ...flat, x: 10, y: 20, scale: 0.5 }, { x: 100, y: 40 })).toEqual({ x: 60, y: 40 });
  });

  it('makes a closer sheet bigger', () => {
    expect(project({ ...flat, z: 700 }, { x: 100, y: 0 }).x).toBeCloseTo(200);
  });

  it('finds the point of a tilted sheet under a point of the screen', () => {
    for (const point of [
      { x: 0, y: 0 },
      { x: 280, y: -150 },
      { x: -300, y: 190 },
    ]) {
      const back = unproject(tilted, project(tilted, point));
      expect(back.x).toBeCloseTo(point.x, 6);
      expect(back.y).toBeCloseTo(point.y, 6);
    }
  });

  it('writes the same pose as CSS', () => {
    expect(transformOf(tilted)).toBe(
      'perspective(1400px) translate3d(320px, -90px, -140px) rotateY(38deg) rotateZ(7deg) scale(0.4)',
    );
  });
});

describe('lensOnSheet', () => {
  it('is wider on a sheet seen from the side, so it looks round on screen', () => {
    const facing = lensOnSheet({ ...flat, scale: 0.5 }, { x: 0, y: 0 }, 50);
    const turned = lensOnSheet({ ...flat, scale: 0.5, turn: 60 }, { x: 0, y: 0 }, 50);

    expect(facing).toMatchObject({ x: 0, y: 0, radiusX: 100, radiusY: 100 });
    expect(turned.radiusX).toBeGreaterThan(190);
    expect(turned.radiusY).toBeCloseTo(100, 0);
  });
});

describe('lensTouches', () => {
  const touches = (x: number, y: number) => lensTouches(lensOnSheet(flat, { x, y }, 50), 200, 100);

  it('is true while any part of the lens is over the sheet', () => {
    expect(touches(0, 0)).toBe(true);
    expect(touches(149, 0)).toBe(true);
    expect(touches(0, -99)).toBe(true);
  });

  it('is false once the lens has left it, by any side', () => {
    expect(touches(151, 0)).toBe(false);
    expect(touches(-151, 0)).toBe(false);
    expect(touches(0, 101)).toBe(false);
  });
});

describe('areaOnScreen', () => {
  const flat = { x: 100, y: 0, z: 0, turn: 0, roll: 0, scale: 1 };

  it('is the sheet itself when it faces the viewer', () => {
    expect(areaOnScreen(flat, 200, 100)).toEqual({ x: 100, y: 0, halfWidth: 100, halfHeight: 50 });
  });

  it('grows and moves outwards when the sheet comes closer', () => {
    const near = areaOnScreen({ ...flat, z: 160 }, 200, 100);
    expect(near.x).toBeGreaterThan(100);
    expect(near.halfWidth).toBeGreaterThan(100);
  });
});
