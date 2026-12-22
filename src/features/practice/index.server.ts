import type { Locale } from '@/config/locales';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { PracticeText } from './model/practice-text';

const texts: Record<Locale, PracticeText> = { en, 'pt-br': ptBr, es };

/** Text of the section in one language, read while the page is prerendered. */
export const practiceFor = (locale: Locale): PracticeText => texts[locale];
