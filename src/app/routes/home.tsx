import { Link } from 'react-router';
import { owner } from '@/config/site';
import { Contact } from '@/features/contact';
import { resumeAddress } from '@/features/contact/index.server';
import { Experience } from '@/features/experience';
import { experienceFor } from '@/features/experience/index.server';
import { Field } from '@/features/field';
import { fieldFor } from '@/features/field/index.server';
import { localeFromPath, useLocale } from '@/features/i18n';
import { Practice } from '@/features/practice';
import { practiceFor } from '@/features/practice/index.server';
import { projectsFor } from '@/features/projects/index.server';
import { SkillsMap } from '@/features/skills';
import { skillsFor } from '@/features/skills/index.server';
import { Finale, Stage } from '@/features/stage';
import { usePageContext } from '../page-context';
import { PageMeta } from '../page-meta';
import type { Route } from './+types/home';

const profiles = [
  { label: 'GitHub', href: owner.github },
  { label: 'LinkedIn', href: owner.linkedin },
];

/** Picks the words of one language, so the others do not travel with the page. */
export function loader({ url }: Route.LoaderArgs) {
  const locale = localeFromPath(url.pathname);
  return {
    projects: projectsFor(locale),
    practice: practiceFor(locale),
    experience: experienceFor(locale),
    field: fieldFor(locale),
    skills: skillsFor(locale),
    resume: resumeAddress(locale),
  };
}

/** Everything below the first screen. Its HTML is always there, and its code arrives when the visitor is near. */
const askForParts = () => [Practice, Experience, Field, SkillsMap].map((part) => part.preload());

// The build draws the whole page, so it needs all of them from the start.
if (import.meta.env.SSR) await Promise.all(askForParts());

/** Only runs when the visitor comes from another page of the site. A link to a part has to find it there. */
export async function clientLoader({ serverLoader }: Route.ClientLoaderArgs) {
  // A part whose code does not arrive is left out. It must not take the page with it.
  const [data] = await Promise.all([serverLoader(), Promise.allSettled(askForParts())]);
  return data;
}

/** Home page. */
export default function Home({ loaderData }: Readonly<Pick<Route.ComponentProps, 'loaderData'>>) {
  const { home } = useLocale().messages;
  const { build } = usePageContext();

  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <PageMeta
        title={home.title}
        description={home.description}
        person={{ jobTitle: home.role.replace(/\.$/, '') }}
      />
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
      <Practice text={loaderData.practice} />
      <Experience content={loaderData.experience} />
      <Field content={loaderData.field} />
      <SkillsMap text={loaderData.skills} />
      <Finale id="contact" projects={loaderData.projects}>
        <Contact resume={loaderData.resume} />
      </Finale>
    </main>
  );
}
