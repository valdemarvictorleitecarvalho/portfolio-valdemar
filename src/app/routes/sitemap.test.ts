import { afterEach, describe, expect, it, vi } from 'vitest';
import { addresses } from '@/config/pages';
import { loader as robots } from './robots';
import { loader as sitemap } from './sitemap';

afterEach(() => vi.unstubAllEnvs());

const published = () => vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'example.com');
const read = async (response: Response) =>
  new DOMParser().parseFromString(await response.text(), 'application/xml');

describe('sitemap.xml', () => {
  it('lists every address of the site, at the published domain', async () => {
    published();
    const response = sitemap();
    expect(response.headers.get('content-type')).toBe('application/xml');

    const found = [...(await read(response)).querySelectorAll('loc')].map((loc) => loc.textContent);

    expect(found.toSorted((a, b) => a.localeCompare(b))).toEqual(
      addresses()
        .map((address) => `https://example.com${address}`)
        .toSorted((a, b) => a.localeCompare(b)),
    );
  });

  it('says for each address where the same page is in every language', async () => {
    published();
    const urls = [...(await read(sitemap())).querySelectorAll('url')];
    const about = urls.find(
      (url) => url.querySelector('loc')?.textContent === 'https://example.com/es/about-this-site/',
    );

    const others = [...(about?.getElementsByTagName('xhtml:link') ?? [])].map((link) => [
      link.getAttribute('hreflang'),
      link.getAttribute('href'),
    ]);

    expect(others).toEqual([
      ['en', 'https://example.com/about-this-site/'],
      ['pt-BR', 'https://example.com/pt-br/about-this-site/'],
      ['es', 'https://example.com/es/about-this-site/'],
    ]);
  });
});

describe('robots.txt', () => {
  it('allows everything and points to the sitemap', async () => {
    published();
    const response = robots();

    expect(response.headers.get('content-type')).toBe('text/plain');
    expect(await response.text()).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml\n',
    );
  });

  it('points to the local preview outside the host', async () => {
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', '');

    expect(await robots().text()).toContain('Sitemap: http://127.0.0.1:4173/sitemap.xml');
  });
});
