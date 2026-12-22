import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { projectsFor } from '../index.server';

const folder = import.meta.dirname;
const file = (slug: string, name: string) => join(folder, slug, name);

describe.each(enabledLocales)('project content in %s', (locale) => {
  const projects = projectsFor(locale);

  it('has the four selected projects in order', () => {
    expect(projects.map(({ title }) => title)).toEqual(['VSentinel', 'OckhamLink', 'Data Portal', 'TiaBete']);
  });

  it('declares the real size of every image, so nothing jumps while loading', async () => {
    for (const { slug, screen, detail } of projects) {
      const real = await sharp(file(slug, 'screen.webp')).metadata();
      expect([slug, screen.width, screen.height]).toEqual([slug, real.width, real.height]);
      if (detail) {
        const side = await sharp(file(slug, 'detail.webp')).metadata();
        expect([slug, detail.width, detail.height]).toEqual([slug, side.width, side.height]);
      }
    }
  });

  it('marks every screen that shows sample data (CA15)', () => {
    const withData = projects.filter(({ sampleData }) => sampleData).map(({ slug }) => slug);
    expect(withData).toEqual(['vsentinel', 'data-portal', 'tiabete']);
  });
});

it('has a drawing for every screen', () => {
  for (const slug of ['vsentinel', 'ockhamlink', 'data-portal', 'tiabete']) {
    const names = readdirSync(join(folder, slug));
    for (const name of names.filter((name) => /^(screen|detail)\.webp$/.test(name))) {
      expect(names).toContain(name.replace('.webp', '.drawing.webp'));
    }
  }
});
