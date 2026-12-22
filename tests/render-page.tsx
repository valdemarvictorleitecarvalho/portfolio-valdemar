import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import type { Locale } from '@/config/locales';
import { LocaleProvider } from '@/features/i18n';
import { messagesFor } from '@/features/i18n/index.server';

/** Renders something as it would appear inside a page of the given language. */
export function renderPage(children: ReactNode, locale: Locale = 'en') {
  return render(
    <MemoryRouter>
      <LocaleProvider value={{ locale, messages: messagesFor(locale) }}>{children}</LocaleProvider>
    </MemoryRouter>,
  );
}
