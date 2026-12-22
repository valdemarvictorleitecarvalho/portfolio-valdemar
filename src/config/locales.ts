/**
 * Every language of the site. `segment` is the first part of its address, and English has none.
 * To add one: describe it here, write its messages in `src/features/i18n/data`, then enable it below.
 */
export const locales = {
  en: { segment: '', lang: 'en', name: 'English' },
  'pt-br': { segment: 'pt-br', lang: 'pt-BR', name: 'Português' },
  es: { segment: 'es', lang: 'es', name: 'Español' },
} as const;

export type Locale = keyof typeof locales;

/** Languages that get pages. Spanish joins once a fluent speaker has reviewed it. */
export const enabledLocales: readonly Locale[] = ['en', 'pt-br'];

export const defaultLocale: Locale = 'en';
