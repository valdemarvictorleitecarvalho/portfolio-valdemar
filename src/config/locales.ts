/**
 * Every language of the site. `segment` is the first part of its address, and English has none.
 * To add one: describe it here, write its messages in `src/features/i18n/data`, then enable it below.
 */
export const locales = {
  en: { segment: '', lang: 'en', openGraph: 'en_US', name: 'English' },
  'pt-br': { segment: 'pt-br', lang: 'pt-BR', openGraph: 'pt_BR', name: 'Português' },
  es: { segment: 'es', lang: 'es', openGraph: 'es_ES', name: 'Español' },
} as const;

export type Locale = keyof typeof locales;

/** Languages that get pages. One that is described above but missing here has no page, link or menu item. */
export const enabledLocales: readonly Locale[] = ['en', 'pt-br', 'es'];

export const defaultLocale: Locale = 'en';

/** Address of the home in a language. It always ends with a slash. */
export const homeAddress = (locale: Locale) => `/${locales[locale].segment}/`.replace('//', '/');
