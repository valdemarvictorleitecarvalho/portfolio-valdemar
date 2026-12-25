import { enabledLocales, type Locale } from '@/config/locales';
import { forgetPreference, savePreference } from '@/shared/lib/storage';
import { LOCALE_KEY, resolveLocale } from './resolve-locale';

/**
 * Remembers the language that the visitor asked for. Asking for the one of the browser is going back to following it,
 * so that choice is forgotten.
 */
export function chooseLocale(locale: Locale): void {
  if (locale === resolveLocale(null, navigator.languages, enabledLocales)) forgetPreference(LOCALE_KEY);
  else savePreference(LOCALE_KEY, locale);
}
