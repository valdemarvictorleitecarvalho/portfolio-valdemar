import type { Locale } from '@/config/locales';
import { owner } from '@/config/site';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { ExperienceText } from './model/experience-text';
import { type Month, monthOf } from './model/timeline';

/** What the section needs. `today` is the day of the build, which the page shows until the browser has its own. */
export type ExperienceContent = { text: ExperienceText; today: Month };

const texts: Record<Locale, ExperienceText> = { en, 'pt-br': ptBr, es };

/** Content of the section in one language, read while the page is prerendered. */
export function experienceFor(locale: Locale, now = new Date()): ExperienceContent {
  return { text: texts[locale], today: monthOf(now, owner.timeZone) };
}
