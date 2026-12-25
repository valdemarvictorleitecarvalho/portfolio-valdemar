import { expect, it } from 'vitest';
import { siteAddress } from './address';

it('is the production address that Vercel says, and the local preview anywhere else', () => {
  expect(siteAddress({ VERCEL: '1', VERCEL_PROJECT_PRODUCTION_URL: 'a.dev' })).toBe('https://a.dev');
  expect(siteAddress({})).toBe('http://127.0.0.1:4173');
});

it('stops a build on Vercel that does not know where it is published', () => {
  expect(() => siteAddress({ VERCEL: '1' })).toThrow(/VERCEL_PROJECT_PRODUCTION_URL/);
});
