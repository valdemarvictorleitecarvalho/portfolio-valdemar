import { describe, expect, it } from 'vitest';
import { drawnAcross, drawnDown } from './pen';

const viewport = 1000;

describe('the pen', () => {
  it('has drawn nothing of what is still below the screen', () => {
    expect(drawnDown(1000, 2000, viewport)).toBe(0);
    expect(drawnAcross(1000, 500, viewport)).toBe(0);
  });

  it('goes down a tall element as it scrolls by', () => {
    expect(drawnDown(720, 2000, viewport)).toBe(0);
    expect(drawnDown(-280, 2000, viewport)).toBe(0.5);
    expect(drawnDown(-1280, 2000, viewport)).toBe(1);
  });

  it('finishes a drawing before it reaches the top, whatever its height', () => {
    expect(drawnAcross(400, 500, viewport)).toBe(1);
    expect(drawnAcross(300, 3000, viewport)).toBe(1);
  });
});
