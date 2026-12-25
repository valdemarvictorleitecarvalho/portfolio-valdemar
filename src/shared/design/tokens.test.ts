import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { themeColors } from '@/features/theme';

const css = readFileSync('src/shared/design/tokens.css', 'utf8');
const colours = (selector: RegExp) => {
  const block = css.match(selector)?.[1] ?? '';
  return block.match(/--[a-z-]+: #[0-9a-f]+/g);
};

const light = /\n:root \{\n {2}color-scheme: light;([^}]*)\}/;
const dark = /\n\[data-theme="dark"\] \{([^}]*)\}/;
const withoutScript = /:root:not\(\[data-theme\]\) \{([^}]*)\}/;

describe('the colours of the themes', () => {
  it('are the same dark ones for a page whose script never ran', () => {
    expect(colours(withoutScript)).toEqual(colours(dark));
  });

  it('give the browser bar the colour of the page', () => {
    expect(colours(light)?.[0]).toBe(`--paper: ${themeColors.light}`);
    expect(colours(dark)?.[0]).toBe(`--paper: ${themeColors.dark}`);
  });
});
