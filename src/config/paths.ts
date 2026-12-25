import { homeAddress, type Locale } from './locales.ts';

/** Address of the page about the site, without the language. */
export const ABOUT_PAGE = 'about-this-site/';

/** Address of the page of a project, without the language. */
export const workPage = (slug: string): string => `work/${slug}/`;

/** Address of a page in a language. */
export const addressOf = (page: string, locale: Locale): string => `${homeAddress(locale)}${page}`;
