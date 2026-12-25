import { afterEach, describe, expect, it } from 'vitest';
import { angleInOrbit, type SheetView, sheetUnder } from './sheet-view';

const sheetAtLayer = (zIndex: string) => {
  const root = document.createElement('div');
  const inside = document.createElement('img');
  root.append(inside);
  root.style.zIndex = zIndex;
  document.body.append(root);
  document.elementFromPoint = () => inside;
  return { root, project: 0, screen: 1 } as unknown as SheetView;
};

afterEach(() => document.body.replaceChildren());

describe('sheetUnder', () => {
  const stage = document.createElement('div');
  const point = { x: 10, y: 10 };

  it('finds the sheet at a point', () => {
    const sheet = sheetAtLayer('5');
    expect(sheetUnder(stage, [sheet], point, () => true)).toBe(sheet);
  });

  it('does not find a sheet that the head hides, even if the browser does', () => {
    const sheet = sheetAtLayer('2');
    expect(sheetUnder(stage, [sheet], point, () => true)).toBeUndefined();
    expect(sheetUnder(stage, [sheet], point, () => false)).toBe(sheet);
  });
});

it('spreads the sheets evenly around the orbit, from the angle it has turned', () => {
  const places = [
    { project: 0, screen: 0 },
    { project: 1, screen: 0 },
  ];
  expect(angleInOrbit(places, { project: 1, screen: 0 }, 1)).toEqual({ angle: 1 + Math.PI, placed: true });
  expect(angleInOrbit(places, { project: 1, screen: 2 }, 1)).toEqual({ angle: 1, placed: false });
});
