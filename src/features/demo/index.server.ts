import type { Locale } from '@/config/locales';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { DemoText, DemoTexts } from './model/demo-text';

const texts: Record<Locale, DemoTexts> = { en, 'pt-br': ptBr, es };

/** Words of the demonstration of a project in one language, or nothing when the project has none. */
export function demoFor(locale: Locale, slug: string): DemoText | undefined {
  const { controls, projects } = texts[locale];
  const words = projects[slug as keyof typeof projects];
  return words && { controls, words };
}
