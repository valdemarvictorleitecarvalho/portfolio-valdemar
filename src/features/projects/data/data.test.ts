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
