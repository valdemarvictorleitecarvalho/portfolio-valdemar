import { execFileSync } from 'node:child_process';
import { type Locale, locales } from '@/config/locales';
import { owner, site } from '@/config/site';
import type { BuildInfo } from './model/build-info';

/**
 * Facts about the build that is running now. Vercel gives the commit in a variable, because it may build
 * from a copy without the git history.
 */
export function buildInfo(
  locale: Locale,
  environment: Record<string, string | undefined> = process.env,
  now = new Date(),
): BuildInfo {
  const commit =
    environment.VERCEL_GIT_COMMIT_SHA ||
    execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  return {
    commit: commit.slice(0, 7),
    address: `${site.repository}/commit/${commit}`,
    date: new Intl.DateTimeFormat(locales[locale].lang, {
      dateStyle: 'long',
      timeZone: owner.timeZone,
    }).format(now),
  };
}
