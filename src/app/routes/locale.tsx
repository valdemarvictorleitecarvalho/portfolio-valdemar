import { Outlet } from 'react-router';
import { buildInfo } from '@/features/build-info/index.server';
import { LocaleProvider, localeFromPath } from '@/features/i18n';
import { messagesFor } from '@/features/i18n/index.server';
import { SiteFooter } from '../site-footer';
import { SiteHeader } from '../site-header';
import type { Route } from './+types/locale';

export function loader({ url }: Route.LoaderArgs) {
  // Not request.url: that one is the raw data address, such as /pt-br.data, which hides the language.
  const locale = localeFromPath(url.pathname);
  return { locale, messages: messagesFor(locale), build: buildInfo(locale) };
}

/** Wraps every page of one language. */
export default function LocaleLayout({ loaderData }: Route.ComponentProps) {
  return (
    <LocaleProvider value={loaderData}>
      <SiteHeader />
      <Outlet context={loaderData.build} />
      <SiteFooter build={loaderData.build} />
    </LocaleProvider>
  );
}
