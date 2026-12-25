import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';

/**
 * Runs the browser tests that a change can break, in Chromium, after `pnpm check`. It narrows only what it knows to be
 * narrow, and runs everything for the rest. The CI always runs every test in both browsers.
 * Usage: `pnpm verify`, or `pnpm verify --all`.
 */

/** Specs that cross the whole site, run with any change. */
export const ALWAYS = ['failures', 'headers', 'home', 'pages', 'regressions'];

/** Specs that watch each feature. A test fails when a feature or a spec is missing here. */
export const BY_FEATURE: Record<string, string[]> = {
  about: ['pages'],
  'build-info': ['build-note', 'orbit'],
  contact: ['contact'],
  demo: ['demo', 'demo-phone', 'capture', 'work'],
  experience: ['sections', 'spacing', 'scroll'],
  field: ['field', 'devices', 'sections', 'spacing', 'scroll'],
  i18n: ['language', 'audit'],
  palette: ['palette'],
  portrait: ['portrait', 'lens', 'devices'],
  practice: ['sections', 'spacing', 'audit', 'scroll'],
  projects: ['work', 'demo', 'demo-phone', 'orbit', 'contact', 'palette', 'language', 'audit'],
  skills: ['skills', 'devices', 'spacing', 'scroll'],
  stage: ['orbit', 'lens', 'contact', 'devices', 'scroll', 'audit'],
  theme: ['theme', 'portrait'],
};

/** Which features use each one, directly or through another. */
export function importersOf(folder: string): Record<string, string[]> {
  const direct: Record<string, Set<string>> = {};
  for (const name of readdirSync(folder, { recursive: true, encoding: 'utf8' })) {
    const [user = ''] = name.split(sep);
    if (!/\.tsx?$/.test(name) || /\.test\.tsx?$/.test(name) || user === name) continue;
    for (const [, used = ''] of readFileSync(join(folder, name), 'utf8').matchAll(
      /@\/features\/([a-z-]+)/g,
    )) {
      direct[used] ??= new Set();
      if (used !== user) direct[used].add(user);
    }
  }
  const all = (feature: string, seen: Set<string>): Set<string> => {
    for (const user of direct[feature] ?? []) {
      if (!seen.has(user)) all(user, seen.add(user));
    }
    return seen;
  };
  return Object.fromEntries(Object.keys(direct).map((feature) => [feature, [...all(feature, new Set())]]));
}

/** The specs to run for a list of changed files. */
export function specsFor(changed: readonly string[], importers: Record<string, string[]>): string[] | 'all' {
  const specs = new Set<string>();
  for (const file of changed) {
    // Documents, unit tests, and scripts that only make or measure files never reach the browser.
    if (/\.(md|test\.tsx?)$/.test(file) || file.startsWith('docs/')) continue;
    if (/^scripts\/(?!serve|check-output|capture-screen)/.test(file)) continue;
    const spec = /^e2e\/(.+)\.spec\.ts$/.exec(file)?.[1];
    if (spec) {
      specs.add(spec);
      continue;
    }
    const feature = /^src\/features\/([^/]+)\//.exec(file)?.[1];
    if (!feature || !BY_FEATURE[feature]) return 'all';
    for (const name of [feature, ...(importers[feature] ?? [])]) {
      for (const own of BY_FEATURE[name] ?? []) specs.add(own);
    }
  }
  return specs.size ? [...new Set([...ALWAYS, ...specs])].sort((a, b) => a.localeCompare(b)) : [];
}

/** Files that differ from what is published, committed or not. */
function changedFiles(): string[] {
  const git = (...args: string[]) =>
    execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);
  const [base = 'HEAD'] = git('merge-base', 'HEAD', 'origin/main');
  return [...git('diff', '--name-only', base), ...git('ls-files', '--others', '--exclude-standard')];
}

function main() {
  const specs = process.argv.includes('--all')
    ? 'all'
    : specsFor(changedFiles(), importersOf('src/features'));
  if (specs !== 'all' && !specs.length) return console.log('No browser test can see this change.');
  console.log(specs === 'all' ? 'Every browser test, in Chromium.' : `Browser tests: ${specs.join(', ')}.`);
  // The whole path, or `home` would also match the folder above the project.
  const filters = specs === 'all' ? [] : specs.map((name) => `e2e/${name}\\.spec\\.ts`);
  const run = spawnSync('pnpm', ['exec', 'playwright', 'test', ...filters, '--project=chromium'], {
    stdio: 'inherit',
  });
  process.exitCode = run.status ?? 1;
}

if (import.meta.main) main();
