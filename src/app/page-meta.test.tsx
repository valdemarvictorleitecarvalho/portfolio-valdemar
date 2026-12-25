import { render } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { Locale } from '@/config/locales';
import { LocaleProvider } from '@/features/i18n';
import { messagesFor } from '@/features/i18n/index.server';
import { PageMeta } from './page-meta';

const SITE = 'https://example.com';

function show(address: string, locale: Locale, person?: { jobTitle: string }) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <LocaleProvider value={{ locale, messages: messagesFor(locale) }}>
        <Routes>
          <Route element={<Outlet context={{ site: SITE }} />}>
            <Route path="*" element={<PageMeta title="A title" description="About it" person={person} />} />
          </Route>
        </Routes>
      </LocaleProvider>
    </MemoryRouter>,
  );
}

const attribute = (selector: string, name = 'content') =>
  document.querySelector(selector)?.getAttribute(name);
const alternates = () =>
  [...document.querySelectorAll('link[rel="alternate"]')].map((link) => [
    link.getAttribute('hreflang'),
    link.getAttribute('href'),
  ]);

describe('PageMeta', () => {
  it('names the address of the page, and of the same page in every language', () => {
    show('/pt-br/work/tiabete/', 'pt-br');

    expect(attribute('link[rel="canonical"]', 'href')).toBe(`${SITE}/pt-br/work/tiabete/`);
    expect(attribute('meta[property="og:url"]')).toBe(`${SITE}/pt-br/work/tiabete/`);
    expect(alternates()).toEqual([
      ['en', `${SITE}/work/tiabete/`],
      ['pt-BR', `${SITE}/pt-br/work/tiabete/`],
      ['es', `${SITE}/es/work/tiabete/`],
      ['x-default', `${SITE}/work/tiabete/`],
    ]);
  });

  it('gives shared links the title, the description and the image of the language', () => {
    show('/es/', 'es');

    expect(document.title).toBe('A title');
    expect(attribute('meta[name="description"]')).toBe('About it');
    expect(attribute('meta[property="og:title"]')).toBe('A title');
    expect(attribute('meta[property="og:description"]')).toBe('About it');
    expect(attribute('meta[property="og:locale"]')).toBe('es_ES');
    expect(attribute('meta[property="og:image"]')).toBe(`${SITE}/og/es.jpg`);
  });

  it('says who the site is about, in JSON-LD', () => {
    show('/pt-br/', 'pt-br', { jobTitle: 'Engenheiro de software' });
    const data = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? '');

    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Valdemar Carvalho',
      jobTitle: 'Engenheiro de software',
      url: `${SITE}/pt-br/`,
      image: `${SITE}/og/pt-br.jpg`,
      sameAs: [
        'https://github.com/valdemarvictorleitecarvalho',
        'https://linkedin.com/in/valdemar-victor-carvalho',
      ],
    });
  });

  it('describes nobody on a page that is not about the person', () => {
    show('/about-this-site/', 'en');

    expect(document.querySelector('script[type="application/ld+json"]')).toBeNull();
  });
});
