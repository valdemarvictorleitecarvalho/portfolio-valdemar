import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { projectsFor } from '../index.server';

const folder = import.meta.dirname;

describe.each(enabledLocales)('project content in %s', (locale) => {
  const projects = projectsFor(locale);

  it('has the four selected projects in order', () => {
    expect(projects.map(({ title }) => title)).toEqual(['VSentinel', 'OckhamLink', 'Data Portal', 'TiaBete']);
  });

  it('shows more than one screen of each project', () => {
    for (const { screens } of projects) expect(screens.length).toBeGreaterThan(1);
  });

  it('marks every project whose screens show sample data (CA15)', () => {
    expect(projects.filter(({ sampleData }) => !sampleData)).toEqual([]);
  });
});

it('declares the real size of every screen, and each is sharp enough for the magnifier', async () => {
  for (const { slug, screens } of projectsFor('en')) {
    for (const { name, width, height } of screens) {
      const real = await sharp(join(folder, slug, `${name}.${width}.avif`)).metadata();
      expect([slug, name, real.width, real.height]).toEqual([slug, name, width, height]);
      expect(width).toBeGreaterThanOrEqual(width > height ? 2560 : 1170);
    }
  }
});

// Upright screens are the cover two by two on a phone: 184 px wide on one of 412 px, or 322 of its pixels. Without a
// file near that, the browser takes the one of 585 px for each, and they are the largest thing to paint. The other
// places declare widths that are not exact, so the file in between is offered to the cover alone.
it('offers the cover of every upright screen a file near what a phone shows, and nothing else one', () => {
  const widths = (list: string) => [...list.matchAll(/ (\d+)w/g)].map(([, size]) => Number(size));
  const upright = projectsFor('en')
    .flatMap(({ screens }) => screens)
    .filter(({ width, height }) => height > width);
  expect(upright.length).toBeGreaterThan(0);
  for (const { name, srcSet, coverSrcSet } of upright) {
    expect([name, widths(srcSet)]).toEqual([name, [240, 585, 1170]]);
    expect([name, widths(coverSrcSet)]).toEqual([name, [240, 390, 585, 1170]]);
  }
});
