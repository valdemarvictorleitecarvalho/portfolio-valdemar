import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { renderPage } from '../../../../tests/render-page';
import { demoFor } from '../index.server';
import { Demo } from './demo';
import { largestOf } from './view';

type Report = Partial<IntersectionObserverEntry>[];
let observers: ((entries: Report) => void)[] = [];

beforeEach(() => {
  observers = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: Report) => void) {
        observers.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});
afterEach(() => vi.unstubAllGlobals());

// Some demonstrations use more screens than the home, and one without its picture would be an empty source.
const screens = ['home', 'second', 'third', 'fourth'].map((name) => ({
  name,
  srcSet: `/${name}.avif 1170w`,
}));

const show = (slug: string) => {
  const text = demoFor('en', slug);
  if (!text) throw new Error(`${slug} has no words`);
  renderPage(<Demo slug={slug} title={slug} text={text} screens={screens} />);
};

const slugs = ['vsentinel', 'ockhamlink', 'data-portal', 'tiabete'];

it.each(slugs)('brings the controls of %s only when its place is near', async (slug) => {
  show(slug);
  expect(screen.getByText('Sample data')).toBeInTheDocument();
  expect(screen.queryByRole('button')).toBeNull();

  // The browser can join two reports in one call. The last one is what is true now.
  act(() => observers[0]?.([{ isIntersecting: false }, { isIntersecting: true }]));
  expect(await screen.findByRole('button', { name: 'Watch again' }, { timeout: 15_000 })).toBeInTheDocument();
  expect(screen.getByRole('slider', { name: 'Moment of the demonstration' })).toBeInTheDocument();
});

it.each(slugs)('always has a name for the place of %s that can hold the focus', async (slug) => {
  show(slug);
  act(() => observers[0]?.([{ isIntersecting: true }]));
  await screen.findByRole('button', { name: 'Watch again' }, { timeout: 15_000 });

  // Between two presses there is nothing to press, but the keyboard can still be on it.
  expect(document.querySelector('.demo-spot')).toHaveAccessibleName();
});

it('keeps the controls off while a picture of the app is missing', async () => {
  HTMLImageElement.prototype.decode = () => Promise.reject(new Error('gone'));
  show('tiabete');
  act(() => observers[0]?.([{ isIntersecting: true }]));

  expect(await screen.findByRole('button', { name: 'Watch again' }, { timeout: 15_000 })).toBeDisabled();
  expect(screen.getByRole('slider', { name: 'Moment of the demonstration' })).toBeDisabled();
});

it('has every word in each language (CA7)', () => {
  for (const slug of slugs) {
    const [first, ...others] = enabledLocales.map((locale) => demoFor(locale, slug));
    for (const text of others) {
      expect(Object.keys(text?.words.notes ?? {})).toEqual(Object.keys(first?.words.notes ?? {}));
      expect(Object.values(text?.words.notes ?? {}).every(Boolean)).toBe(true);
    }
  }
  expect(demoFor('en', 'nothing')).toBeUndefined();
});

it('goes closer than the cover, so it takes the largest image', () => {
  expect(largestOf('/a.480.avif 480w, /a.1280.avif 1280w, /a.2560.avif 2560w')).toBe('/a.2560.avif');
});
