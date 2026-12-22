import type { Locale } from '@/config/locales';
import { en } from './data/en';
import { es } from './data/es';
import { ptBr } from './data/pt-br';
import type { Messages } from './model/messages';

const messages: Record<Locale, Messages> = { en, 'pt-br': ptBr, es };

/**
 * Text of one language, read while the page is prerendered.
 * The page receives only its own language in the HTML, and the browser downloads no translations.
 */
export const messagesFor = (locale: Locale): Messages => messages[locale];
