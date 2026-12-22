import type { Locale } from '@/config/locales';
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
  if (name === 'project.ts') source.facts = module.default;
  else source.text[name.replace('.ts', '') as Locale] = module.default;
}
for (const [path, address] of Object.entries(images)) {
  const { source, name } = sourceOf(path);
  source.images[name] = address;
}

/** Every project in one language, validated while the page is prerendered. */
export const projectsFor = (locale: Locale): Project[] => buildProjects(locale, sources);
