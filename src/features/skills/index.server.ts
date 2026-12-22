import type { Locale } from '@/config/locales';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { SkillsText } from './model/skills-text';

const texts: Record<Locale, SkillsText> = { en, 'pt-br': ptBr, es };

/** Text of the map in one language, read while the page is prerendered. */
export const skillsFor = (locale: Locale): SkillsText => texts[locale];
