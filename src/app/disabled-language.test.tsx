import { act, fireEvent, screen } from '@testing-library/react';
import { Outlet, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { enabledLocales } from '@/config/locales';
import { addresses } from '@/config/pages';
import { LanguageMenu, localeScript } from '@/features/i18n';
import { renderPage } from '../../tests/render-page';
import { PageMeta } from './page-meta';
import routes from './routes';
import { loader as sitemap } from './routes/sitemap';
import { SitePalette } from './site-palette';

/** CA8: a language that is described but not enabled exists nowhere. Spanish plays that part here. */
vi.mock('@/config/locales', async (original) => ({
  ...(await original<typeof import('@/config/locales')>()),
  enabledLocales: ['en', 'pt-br'],
}));

describe('a language that is not enabled (CA8)', () => {
  it('is really off in this file', () => {
    expect(enabledLocales).toEqual(['en', 'pt-br']);
  });

  it('gets no page and no route', () => {
    expect(addresses().some((address) => address.startsWith('/es/'))).toBe(false);
    expect(addresses()).toContain('/pt-br/');
    expect(routes.flatMap(({ path }) => path ?? [])).not.toContain('es');
    expect(routes.flatMap(({ id }) => (id?.startsWith('locale-') ? id : []))).toEqual([
      'locale-en',
      'locale-pt-br',
    ]);
  });

  it('is not in the sitemap', async () => {
    const xml = await sitemap().text();

    expect(xml).toContain('hreflang="pt-BR"');
    expect(xml).not.toContain('hreflang="es"');
    expect(xml).not.toContain('/es/');
  });

  it('gets no hreflang in a page', () => {
    renderPage(
      <Routes>
        <Route element={<Outlet context={{ site: 'https://example.com' }} />}>
          <Route path="*" element={<PageMeta title="t" description="d" />} />
        </Route>
      </Routes>,
    );
    const found = [...document.querySelectorAll('link[rel="alternate"]')].map((link) =>
      link.getAttribute('hreflang'),
    );

    expect(found).toEqual(['en', 'pt-BR', 'x-default']);
  });

  it('is not in the language menu', () => {
    renderPage(<LanguageMenu />);

    const names = [...document.querySelectorAll('#language-menu a')].map((link) => link.textContent);

    expect(names).toEqual(['English', 'Português']);
  });

  it('is not offered by the palette', async () => {
    renderPage(<SitePalette projects={[]} commit="0123456" />);
    await act(async () => {
      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    });
    await screen.findByRole('combobox');
    const options = screen.getAllByRole('option', { hidden: true }).map((option) => option.textContent);

    expect(options.some((option) => option?.startsWith('Português'))).toBe(true);
    expect(options.some((option) => option?.startsWith('Español'))).toBe(false);
  });

  it('is never where the first visit is sent', () => {
    expect(localeScript(enabledLocales)).not.toContain('/es/');
  });
});
