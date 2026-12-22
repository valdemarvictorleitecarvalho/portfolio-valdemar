import { Link, useOutletContext } from 'react-router';
import { owner } from '@/config/site';
import type { BuildInfo } from '@/features/build-info';
import { localeFromPath, useLocale } from '@/features/i18n';
import { projectsFor } from '@/features/projects/index.server';
import { Stage } from '@/features/stage';
import type { Route } from './+types/home';

const profiles = [
  { label: 'GitHub', href: owner.github },
  { label: 'LinkedIn', href: owner.linkedin },
];

export function loader({ url }: Route.LoaderArgs) {
  return { projects: projectsFor(localeFromPath(url.pathname)) };
}

/** Home page. */
export default function Home({ loaderData }: Pick<Route.ComponentProps, 'loaderData'>) {
  const { home } = useLocale().messages;
  const build = useOutletContext<BuildInfo>();

  return (
    <main>
      <title>{home.title}</title>
      <meta name="description" content={home.description} />
      <Stage projects={loaderData.projects} build={build}>
        <p className="text-lead">
          <strong className="font-strong">{home.role}</strong> {home.lede}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <Link className="link" to="#work">
              {home.work}
            </Link>
          </li>
          {profiles.map(({ label, href }) => (
            <li key={label}>
              <a className="link" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </Stage>
    </main>
  );
}
