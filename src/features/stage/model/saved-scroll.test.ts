import { afterEach, expect, it } from 'vitest';
import { savedScroll } from './saved-scroll';

afterEach(() => sessionStorage.clear());

it('reads the scroll that the router saved for an entry of the history', () => {
  sessionStorage.setItem('react-router-scroll-positions', '{"default":320}');
  expect(savedScroll('default')).toBe(320);
  expect(savedScroll('other')).toBeUndefined();
});

it('has nothing to give back without a save, or with one it cannot read', () => {
  expect(savedScroll('default')).toBeUndefined();
  sessionStorage.setItem('react-router-scroll-positions', 'not json');
  expect(savedScroll('default')).toBeUndefined();
});
