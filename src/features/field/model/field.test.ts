import { describe, expect, it } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { photos } from '../data/photos';
import { places } from '../data/places';
import { prints } from '../data/prints.generated';
import { fieldFor } from '../index.server';
import { bringForward } from './order';
import { distance, homeAt } from './scale';

describe('the line to scale', () => {
  it('measures the trips', () => {
    expect(Math.round(distance(places.home, places['sao-paulo']))).toBe(2147);
    expect(Math.round(distance(places.home, places['joao-pessoa']))).toBe(115);
  });

  it('puts home where the two trips meet', () => {
    expect(homeAt(300, 100)).toBe(0.75);
    const { home, stops } = fieldFor('en');
    expect(home.at / (1 - home.at)).toBeCloseTo((stops[0]?.kilometres ?? 0) / (stops[1]?.kilometres ?? 1));
  });

  it('has the west on the left', () => {
    expect(places['sao-paulo'].longitude).toBeLessThan(places.home.longitude);
    expect(places['joao-pessoa'].longitude).toBeGreaterThan(places.home.longitude);
  });
});

describe('bringForward', () => {
  it('changes the places of two photos and leaves the others', () => {
    expect(bringForward(['a', 'b', 'c', 'd'], 'c')).toEqual(['c', 'b', 'a', 'd']);
  });

  it('changes nothing for the first one, or for one that is not there', () => {
    expect(bringForward(['a', 'b'], 'a')).toEqual(['a', 'b']);
    expect(bringForward(['a', 'b'], 'z')).toEqual(['a', 'b']);
  });
});

describe('fieldFor', () => {
  it.each(enabledLocales)('shows every photo once, with its files, in %s', (locale) => {
    const shown = fieldFor(locale).stops.flatMap((stop) => stop.photos);

    expect(shown.map(({ name }) => name).sort()).toEqual(Object.keys(photos).sort());
    for (const { src, srcSet, alt, caption } of shown) {
      expect(src).toContain('.avif');
      expect(srcSet.split(', ')).toHaveLength(3);
      expect(alt.length).toBeGreaterThan(20);
      expect(caption).not.toBe('');
    }
  });

  it.each(enabledLocales)('tells how far TiaBete went, and no farther, in %s', (locale) => {
    const said = JSON.stringify(fieldFor(locale));

    expect(said).toMatch(/semi-?finalist/i);
    expect(said).toContain('102');
    expect(said).toContain('447');
    expect(said).not.toMatch(/389|winner|vencedor|ganador/i);
    expect(said.replace(/semi-?finalist/gi, '')).not.toMatch(/finalist/i);
  });

  it('has every photo in characters', () => {
    expect(Object.keys(prints).sort()).toEqual(Object.keys(photos).sort());
  });
});
