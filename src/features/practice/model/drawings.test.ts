import { describe, expect, it } from 'vitest';
import { tasks } from '../data/tasks';
import { ARCHITECTURES, untangled } from './architecture';
import { STEPS, withTeam } from './route';
import { graph } from './tasks';
import { SLICES, slices } from './tracks';

const inside = ({ x, y }: { x: number; y: number }) => x >= 0 && x <= 1 && y >= 0 && y <= 1;

describe('route', () => {
  it('has nine steps, and the team ones are together', () => {
    expect(STEPS).toHaveLength(9);
    expect(STEPS.filter(withTeam)).toEqual(['refactor', 'agree', 'split', 'build', 'review']);
  });
});

describe('architecture', () => {
  it('places the same six pieces inside the drawing in every style', () => {
    for (const { places, links } of Object.values(ARCHITECTURES)) {
      expect(places).toHaveLength(6);
      expect(places.every(inside)).toBe(true);
      expect(links.flat().every((piece) => piece >= 0 && piece < 6)).toBe(true);
    }
  });

  it('goes from tangled to clean, losing the links that were not needed', () => {
    const before = untangled(0);
    const after = untangled(1);
    expect(before.places).not.toEqual(after.places);
    expect([...before.places, ...after.places].every(inside)).toBe(true);
    expect(after.links.filter((link) => link.weight > 0).length).toBeLessThan(before.links.length);
  });
});

describe('tasks', () => {
  it('are the ones of the backlog, and only wait for each other', () => {
    expect(tasks).toHaveLength(66);
    expect(tasks.filter((task) => task.track === 'A')).toHaveLength(35);
    const ids = new Set(tasks.map((task) => task.id));
    expect(ids.size).toBe(66);
    expect(tasks.flatMap((task) => task.after).every((id) => ids.has(id))).toBe(true);
  });

  it.each(['wide', 'tall'] as const)('each have a point of their own in the %s drawing', (shape) => {
    const { points, width, height } = graph(tasks, shape);
    expect(new Set(points.map(({ x, y }) => `${x} ${y}`)).size).toBe(66);
    expect(points.every(({ x, y }) => x >= 0 && x <= width && y >= 0 && y <= height)).toBe(true);
  });
});

describe('tracks', () => {
  it('count the slices of the plans', () => {
    expect(SLICES).toEqual({ hand: 9, mentor: 15, delegated: 14 });
    expect(slices()).toHaveLength(38);
  });
});
