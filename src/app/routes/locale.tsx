import { Outlet } from 'react-router';
import { siteAddress } from '@/config/address';
import { buildInfo } from '@/features/build-info/index.server';
import { LocaleProvider, localeFromPath } from '@/features/i18n';
import { messagesFor } from '@/features/i18n/index.server';
import { projectsFor } from '@/features/projects/index.server';
import type { PageContext } from '../page-context';
import { SiteFooter } from '../site-footer';
import { SiteHeader } from '../site-header';
import { SitePalette } from '../site-palette';
import type { Route } from './+types/locale';

/** What every page of one language shares, as the header and the palette need it. */
export function loader({ url }: Route.LoaderArgs) {
  // Not request.url: that one is the raw data address, such as /pt-br.data, which hides the language.
  const locale = localeFromPath(url.pathname);
  const projects = projectsFor(locale).map(({ slug, title, hasPage }) => ({ slug, title, hasPage }));
  return { locale, messages: messagesFor(locale), build: buildInfo(locale), site: siteAddress(), projects };
}

/** Wraps every page of one language. */
export default function LocaleLayout({ loaderData }: Route.ComponentProps) {
  return (
    <LocaleProvider value={loaderData}>
      <SiteHeader>
        <SitePalette projects={loaderData.projects} commit={loaderData.build.commit} />
      </SiteHeader>
      <Outlet context={{ build: loaderData.build, site: loaderData.site } satisfies PageContext} />
      <SiteFooter build={loaderData.build} />
    </LocaleProvider>
  );
}
