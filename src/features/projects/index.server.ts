import type { Locale } from '@/config/locales';
import { buildProjects, type Project, type ProjectSource } from './model/project';

// Found by folder, so adding a project never touches the code: see "Add a project" in the README.
const modules = import.meta.glob<Record<string, unknown>>('./data/*/*.ts', { eager: true });
const images = import.meta.glob<string>('./data/*/*.webp', { eager: true, query: '?url', import: 'default' });

const assetNames = {
  'screen.webp': 'screen',
  'screen.drawing.webp': 'screenDrawing',
  'detail.webp': 'detail',
  'detail.drawing.webp': 'detailDrawing',
} as const;

const sources: Record<string, ProjectSource> = {};
const sourceOf = (path: string) => {
  const [, , slug = '', name = ''] = path.split('/');
  sources[slug] ??= { facts: undefined, text: {}, assets: {} };
  return { source: sources[slug], name };
};

for (const [path, module] of Object.entries(modules)) {
  const { source, name } = sourceOf(path);
  if (name === 'project.ts') source.facts = module.default;
  else source.text[name.replace('.ts', '') as Locale] = module.default;
}
for (const [path, url] of Object.entries(images)) {
  const { source, name } = sourceOf(path);
  if (name in assetNames) source.assets[assetNames[name as keyof typeof assetNames]] = url;
}

/** Every project in one language, validated while the page is prerendered. */
export const projectsFor = (locale: Locale): Project[] => buildProjects(locale, sources);
