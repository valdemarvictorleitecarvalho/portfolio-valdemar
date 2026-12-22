import { describe, expect, it } from 'vitest';
import { localeFromPath, localeScript, localizedPath, resolveLocale } from './resolve-locale';

describe('resolveLocale', () => {
  it('prefers the saved choice over the browser', () => {
    expect(resolveLocale('en', ['pt-BR'], ['en', 'pt-br'])).toBe('en');
  });

  it('uses the first browser language we speak, whatever the region', () => {
    expect(resolveLocale(null, ['fr-FR', 'pt-PT', 'en'], ['en', 'pt-br'])).toBe('pt-br');
    expect(resolveLocale(null, ['ES-419'], ['en', 'es'])).toBe('es');
  });

  it('falls back to English for anything unknown or not enabled yet', () => {
    expect(resolveLocale(null, ['ja'], ['en', 'pt-br'])).toBe('en');
    expect(resolveLocale(null, ['es'], ['en', 'pt-br'])).toBe('en');
    expect(resolveLocale('es', ['pt-BR'], ['en', 'pt-br'])).toBe('pt-br');
    expect(resolveLocale('klingon', [], ['en'])).toBe('en');
  });
});

describe('paths', () => {
  it('reads the language of an address', () => {
    expect(localeFromPath('/')).toBe('en');
    expect(localeFromPath('/work/tiabete/')).toBe('en');
    expect(localeFromPath('/pt-br/')).toBe('pt-br');
    expect(localeFromPath('/pt-br/work/tiabete/')).toBe('pt-br');
    expect(localeFromPath('/essays/')).toBe('en');
  });

  it('finds the same page in another language', () => {
    expect(localizedPath('/', 'pt-br')).toBe('/pt-br/');
    expect(localizedPath('/pt-br/work/tiabete/', 'en')).toBe('/work/tiabete/');
    expect(localizedPath('/pt-br/work/tiabete', 'es')).toBe('/es/work/tiabete/');
  });
});

describe('localeScript', () => {
  const visit = (pathname: string, languages: string[], saved: string | null = null) => {
    let destination: string | null = null;
    const location = { pathname, search: '?ref=cv', hash: '', replace: (to: string) => (destination = to) };
    new Function('location', 'navigator', 'localStorage', localeScript(['en', 'pt-br']))(
      location,
      { languages },
      { getItem: () => saved },
    );
    return destination;
  };

  it('sends a first visit to the browser language, keeping the query', () => {
    expect(visit('/', ['pt-BR'])).toBe('/pt-br/?ref=cv');
  });

  it('leaves English visitors, saved choices and direct links alone', () => {
    expect(visit('/', ['en-GB'])).toBeNull();
    expect(visit('/', ['pt-BR'], 'en')).toBeNull();
    expect(visit('/pt-br/', ['en-US'])).toBeNull();
    expect(visit('/work/tiabete/', ['pt-BR'])).toBeNull();
  });
});
