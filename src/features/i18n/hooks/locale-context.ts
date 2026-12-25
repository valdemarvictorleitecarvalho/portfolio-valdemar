import { createContext, useContext } from 'react';
import type { Locale } from '@/config/locales';
import type { Messages } from '../model/messages';

const LocaleContext = createContext<{ locale: Locale; messages: Messages } | null>(null);

/** Gives the language of the current address to everything inside the page. */
export const LocaleProvider = LocaleContext.Provider;

/** Language and text of the current page. */
export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale needs a LocaleProvider above it');
  return value;
}
