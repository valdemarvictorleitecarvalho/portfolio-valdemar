import type { Locale } from '@/config/locales';
import { fill } from '@/features/i18n';
import { portraitColumns } from '@/features/portrait/index.server';
import { projectsFor } from '@/features/projects/index.server';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { AboutText } from './model/about-text';

const texts: Record<Locale, AboutText> = { en, 'pt-br': ptBr, es };

/** A drawing of a screen, as it is around the face. */
export type Drawing = { sketch: string; ratio: number };

/** What the page needs, read while it is prerendered. */
export type AboutContent = { text: AboutText; drawings: readonly Drawing[] };

/** Text of the page in one language, with the numbers of the portrait, and the first drawing of each project. */
export function aboutFor(locale: Locale): AboutContent {
  const text = texts[locale];
  const { lens } = text.layers;
  const columns = { lens: `${portraitColumns.lens}`, face: `${portraitColumns.face}` };
  return {
    text: { ...text, layers: { ...text.layers, lens: { ...lens, text: fill(lens.text, columns) } } },
    drawings: projectsFor(locale).flatMap(({ screens: [first] }) =>
      first ? [{ sketch: first.sketch, ratio: first.width / first.height }] : [],
    ),
  };
}
