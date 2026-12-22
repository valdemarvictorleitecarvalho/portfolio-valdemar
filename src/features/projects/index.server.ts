import type { Locale } from '@/config/locales';
import { buildPage, type ProjectPage } from './model/page';
import { buildProjects, type Project, type ProjectSource } from './model/project';

// Found by folder, so adding a project never touches the code: see "Add a project" in the README.
const modules = import.meta.glob<Record<string, unknown>>(['./data/*/*.ts', '!**/*.test.ts'], {
  eager: true,
});
const images = import.meta.glob<string>('./data/*/*.{avif,webp}', {
  eager: true,
  // As files, even the small ones: written into the page they would be downloaded again in every language.
  query: '?url&no-inline',
  import: 'default',
});

const sources: Record<string, ProjectSource> = {};
const sourceOf = (path: string) => {
  const [, , slug = '', name = ''] = path.split('/');
  sources[slug] ??= { facts: undefined, text: {}, images: {} };
  return { source: sources[slug], name };
};

for (const [path, module] of Object.entries(modules)) {
  const { source, name } = sourceOf(path);
  const [kind = '', language] = name.replace(/\.ts$/, '').split('.');
  if (kind === 'project') source.facts = module.default;
  else if (kind !== 'page') source.text[kind as Locale] = module.default;
  else if (language) source.pageText = { ...source.pageText, [language]: module.default };
  else source.page = module.default;
}
for (const [path, address] of Object.entries(images)) {
  const { source, name } = sourceOf(path);
  source.images[name] = address;
}

/** Every project in one language, validated while the page is prerendered. */
export const projectsFor = (locale: Locale): Project[] => buildProjects(locale, sources);

/** The page of a project in one language, or nothing when the address is not of a project with a page. */
export const pageFor = (locale: Locale, slug: string): ProjectPage | undefined =>
  buildPage(locale, slug, sources);
