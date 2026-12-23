import type { Locale } from './locales';

/** Facts about the owner that appear on every page, kept together so they never drift apart. */
export const owner = {
  name: 'Valdemar Carvalho',
  /** Campina Grande follows Fortaleza time, which has no daylight saving. */
  timeZone: 'America/Fortaleza',
  github: 'https://github.com/valdemarvictorleitecarvalho',
  linkedin: 'https://linkedin.com/in/valdemar-victor-carvalho',
  /** In base64, because the plain address must not be in any file of the site. `pnpm check` looks for it. */
  encodedEmail: 'dmFsZGVtYXJ2aWN0b3JsZWl0ZUBnbWFpbC5jb20=',
  /** Files in `public`. A link appears once its file is there. None of them can have the phone number. */
  resumes: {
    en: 'valdemar-carvalho-resume-english.pdf',
    'pt-br': 'valdemar-carvalho-curriculo.pdf',
    es: 'valdemar-carvalho-curriculum-espanol.pdf',
  } satisfies Record<Locale, string>,
} as const;

/** Facts about the site itself. */
export const site = {
  repository: 'https://github.com/valdemarvictorleitecarvalho/portfolio-valdemar',
} as const;

/** Results of `pnpm measure --save`, shown on the page about the site. They are never written by hand. */
export type Measured = {
  /** Day of the measurement, as `2026-12-22`. */
  date: string;
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  scriptKilobytes: number;
  tests: number;
};
