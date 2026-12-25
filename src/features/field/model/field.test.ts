import { describe, expect, it } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { photos } from '../data/photos';
import { places } from '../data/places';
import { prints } from '../data/prints.generated';
import { fieldFor } from '../index.server';
import { bringForward } from './order';
import { distance } from './scale';

describe('the trips', () => {
  it('measures the trips', () => {
    expect(Math.round(distance(places.home, places['sao-paulo']))).toBe(2147);
    expect(Math.round(distance(places.home, places['joao-pessoa']))).toBe(115);
  });

  it('tells the trips in the order they happened', () => {
    expect(fieldFor('en').stops.map(({ id }) => id)).toEqual(['joao-pessoa', 'sao-paulo']);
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

    expect(shown.map(({ name }) => name).toSorted((a, b) => a.localeCompare(b))).toEqual(
      Object.keys(photos).toSorted((a, b) => a.localeCompare(b)),
    );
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
    expect(Object.keys(prints).toSorted((a, b) => a.localeCompare(b))).toEqual(
      Object.keys(photos).toSorted((a, b) => a.localeCompare(b)),
    );
  });
});
