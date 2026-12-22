/**
 * Where the site is published, without the last slash. Vercel says it during the build, so the address is never
 * written by hand and changes with the domain. Anywhere else it is the local preview. Only for the build.
 */
export const siteAddress = (environment: Record<string, string | undefined> = process.env): string =>
  environment.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${environment.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://127.0.0.1:4173';
