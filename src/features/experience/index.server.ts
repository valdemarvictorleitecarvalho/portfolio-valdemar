import type { Locale } from '@/config/locales';
import { owner } from '@/config/site';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { ExperienceText } from './model/experience-text';
import type { Month } from './model/timeline';

/** What the section needs. Today is the day of the build, so the page and the browser agree on it. */
export type ExperienceContent = { text: ExperienceText; today: Month };

const texts: Record<Locale, ExperienceText> = { en, 'pt-br': ptBr, es };

/** Content of the section in one language, read while the page is prerendered. */
export function experienceFor(locale: Locale, now = new Date()): ExperienceContent {
  const parts = new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: '2-digit',
    timeZone: owner.timeZone,
  });
  const [{ value: month } = { value: '' }, , { value: year } = { value: '' }] = parts.formatToParts(now);
  return { text: texts[locale], today: `${year}-${month}` as Month };
}
