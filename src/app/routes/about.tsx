import { type Measured, owner } from '@/config/site';
import { About } from '@/features/about';
import { aboutFor } from '@/features/about/index.server';
import { localeFromPath } from '@/features/i18n';
import saved from '../../config/measured.json';
import { PageMeta } from '../page-meta';
import type { Route } from './+types/about';

export function loader({ url }: Route.LoaderArgs) {
  // The file is empty until the first measurement.
  const measured = 'date' in saved ? (saved as Measured) : undefined;
  return { text: aboutFor(localeFromPath(url.pathname)), measured };
}

/** How this site was made. */
export default function AboutPage({
  loaderData: { text, measured },
}: Pick<Route.ComponentProps, 'loaderData'>) {
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <PageMeta title={`${text.title}, ${owner.name}`} description={text.lead} />
      <About text={text} measured={measured} />
    </main>
  );
}
