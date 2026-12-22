/** Facts about the owner that appear on every page, kept together so they never drift apart. */
export const owner = {
  name: 'Valdemar Carvalho',
  /** Campina Grande follows Fortaleza time, which has no daylight saving. */
  timeZone: 'America/Fortaleza',
  github: 'https://github.com/valdemarvictorleitecarvalho',
  linkedin: 'https://linkedin.com/in/valdemar-victor-carvalho',
} as const;

/** Facts about the site itself. */
export const site = {
  repository: 'https://github.com/valdemarvictorleitecarvalho/portfolio-valdemar',
} as const;
