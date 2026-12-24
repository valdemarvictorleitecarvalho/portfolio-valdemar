import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import type { Locale } from '@/config/locales';
import { LocaleProvider } from '@/features/i18n';
import { messagesFor } from '@/features/i18n/index.server';

/** Renders something as it would appear inside a page of the given language. */
export function renderPage(children: ReactNode, locale: Locale = 'en') {
  return render(wrap(children, locale));
}

/** The same surroundings, to draw something again with `rerender`, as a change of language does. */
export function wrap(children: ReactNode, locale: Locale = 'en') {
  return (
    <MemoryRouter>
      <LocaleProvider value={{ locale, messages: messagesFor(locale) }}>{children}</LocaleProvider>
    </MemoryRouter>
  );
}
