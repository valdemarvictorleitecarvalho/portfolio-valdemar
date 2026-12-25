/**
 * Every language of the site. `segment` is the first part of its address, and English has none.
 * To add one: describe it here, write its texts in every feature (TypeScript lists the missing files), then enable it
 * below. See "Add a language" in the README.
 */
export const locales = {
  en: { segment: '', lang: 'en', openGraph: 'en_US', name: 'English' },
  'pt-br': { segment: 'pt-br', lang: 'pt-BR', openGraph: 'pt_BR', name: 'Português' },
  es: { segment: 'es', lang: 'es', openGraph: 'es_ES', name: 'Español' },
} as const;

/** Taken from the list above, so a language that is not described does not compile. */
export type Locale = keyof typeof locales;

/** Languages that get pages. One that is described above but missing here has no page, link or menu item. */
export const enabledLocales: readonly Locale[] = ['en', 'pt-br', 'es'];

/** Used when nothing says which language the visitor reads. */
export const defaultLocale: Locale = 'en';

/** Address of the home in a language. It always ends with a slash. */
export const homeAddress = (locale: Locale) => `/${locales[locale].segment}/`.replace('//', '/');
