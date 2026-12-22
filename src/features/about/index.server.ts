import type { Locale } from '@/config/locales';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { AboutText } from './model/about-text';

const texts: Record<Locale, AboutText> = { en, 'pt-br': ptBr, es };

/** Text of the page in one language, read while it is prerendered. */
export const aboutFor = (locale: Locale): AboutText => texts[locale];
