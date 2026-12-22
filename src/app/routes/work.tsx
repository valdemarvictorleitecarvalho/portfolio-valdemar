import { data } from 'react-router';
import { owner } from '@/config/site';
import { localeFromPath } from '@/features/i18n';
import { ProjectPageView } from '@/features/projects';
import { pageFor } from '@/features/projects/index.server';
import { PageMeta } from '../page-meta';
import type { Route } from './+types/work';

export function loader({ url, params }: Route.LoaderArgs) {
  const page = pageFor(localeFromPath(url.pathname), params.slug);
  if (!page) throw data(null, { status: 404 });
  return page;
}

/** Page of one project. */
export default function Work({ loaderData: page }: Pick<Route.ComponentProps, 'loaderData'>) {
  const { title, summary } = page.project;
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <PageMeta title={`${title}, ${owner.name}`} description={summary} />
      {/* A new key, so that going to the next project starts its page from the beginning. */}
      <ProjectPageView key={page.project.slug} page={page} />
    </main>
  );
}
