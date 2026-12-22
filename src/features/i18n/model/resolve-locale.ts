import { defaultLocale, type Locale, locales } from '@/config/locales';

/** Where the visitor's own choice is saved. */
export const LOCALE_KEY = 'locale';

/** The saved choice wins, then the first browser language we speak, ignoring the region. */
export function resolveLocale(
  saved: string | null,
  browserLanguages: readonly string[],
  enabled: readonly Locale[],
): Locale {
  const chosen = enabled.find((locale) => locale === saved);
  if (chosen) return chosen;

  const base = (tag: string) => tag.toLowerCase().split('-')[0];
  for (const language of browserLanguages) {
    const match = enabled.find((locale) => base(locales[locale].lang) === base(language));
    if (match) return match;
  }
  return defaultLocale;
}

const segments = (pathname: string) => pathname.split('/').filter(Boolean);

/** The address decides the language of a page, so shared links always open as they were sent. */
export function localeFromPath(pathname: string): Locale {
  const [first] = segments(pathname);
  const match = Object.entries(locales).find(([, { segment }]) => segment && segment === first);
  return match ? (match[0] as Locale) : defaultLocale;
}

/** The address of the same page in another language. */
export function localizedPath(pathname: string, locale: Locale): string {
  const rest = segments(pathname).slice(locales[localeFromPath(pathname)].segment ? 1 : 0);
  const parts = [locales[locale].segment, ...rest].filter(Boolean);
  return parts.length ? `/${parts.join('/')}/` : '/';
}

/**
 * Runs in the document head and only acts on `/`, before the first paint.
 * It repeats `resolveLocale` as text because no module has loaded at that point.
 */
export function localeScript(enabled: readonly Locale[]): string {
  const options = enabled.map((locale) => [
    locale,
    locales[locale].lang.toLowerCase().split('-')[0],
    localizedPath('/', locale),
  ]);
  return `(function(){if(location.pathname!=='/')return;var o=${JSON.stringify(options)},s=null,m;
try{s=localStorage.getItem('${LOCALE_KEY}')}catch(e){}
m=o.find(function(x){return x[0]===s});
if(!m)(navigator.languages||[]).some(function(l){return m=o.find(function(x){return x[1]===l.toLowerCase().split('-')[0]})});
if(m&&m[2]!=='/')location.replace(m[2]+location.search+location.hash)})()`;
}
