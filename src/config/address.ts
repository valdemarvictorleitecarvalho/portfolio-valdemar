/**
 * Where the site is published, without the last slash. Vercel says it during the build, so the address is never
 * written by hand and changes with the domain. Anywhere else it is the local preview. Only for the build.
 */
export function siteAddress(environment: Record<string, string | undefined> = process.env): string {
  const host = environment.VERCEL_PROJECT_PRODUCTION_URL;
  if (host) return `https://${host}`;
  if (environment.VERCEL)
    throw new Error(
      'Vercel did not say VERCEL_PROJECT_PRODUCTION_URL. Expose the system variables to the build.',
    );
  return 'http://127.0.0.1:4173';
}
