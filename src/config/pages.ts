import { existsSync, readdirSync } from 'node:fs';
import { enabledLocales } from './locales.ts';
import { ABOUT_PAGE, addressOf, workPage } from './paths.ts';

const PROJECTS = 'src/features/projects/data';

/** Projects with a page: the ones with a `page.ts` in their folder. Only for the build, since it reads the disk. */
const projectsWithPage = () =>
  readdirSync(PROJECTS).filter((slug) => existsSync(`${PROJECTS}/${slug}/page.ts`));

/** Pages of the site, without the language. Empty is the home. */
export const pages = (): string[] => ['', ...projectsWithPage().map(workPage), ABOUT_PAGE];

/** Every address of the site, in every enabled language. */
export const addresses = () =>
  enabledLocales.flatMap((locale) => pages().map((page) => addressOf(page, locale)));
