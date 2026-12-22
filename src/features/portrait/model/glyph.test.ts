import { describe, expect, it } from 'vitest';
import { glyphLevel } from './glyph';

const [hair, skin, light] = [0.02, 0.6, 0.95];

describe('glyphLevel', () => {
  it('uses dense characters for dark areas on paper', () => {
    expect(glyphLevel(hair, 'light', 14)).toBeGreaterThan(glyphLevel(skin, 'light', 14));
    expect(glyphLevel(skin, 'light', 14)).toBeGreaterThan(glyphLevel(light, 'light', 14));
  });

  it('uses dense characters for light areas in the dark theme, and never loses the hair', () => {
    expect(glyphLevel(light, 'dark', 14)).toBeGreaterThan(glyphLevel(skin, 'dark', 14));
    expect(glyphLevel(skin, 'dark', 14)).toBeGreaterThan(glyphLevel(hair, 'dark', 14));
    expect(glyphLevel(hair, 'dark', 14)).toBeGreaterThan(0);
  });

  it('stays inside the character set', () => {
    for (const theme of ['light', 'dark'] as const) {
      for (const tone of [0, 1]) {
        expect(glyphLevel(tone, theme, 14)).toBeGreaterThanOrEqual(0);
        expect(glyphLevel(tone, theme, 14)).toBeLessThanOrEqual(13);
      }
    }
  });
});
