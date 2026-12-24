import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import type { Measured } from '../src/config/site.ts';
import { scriptsOf } from './check-output.ts';
import { serve } from './serve.ts';

/**
 * Measures the finished site with Lighthouse on an emulated phone, and fails when a budget of the specification is
 * broken. With `--save` it also writes the numbers that the site shows. Usage, after a build: `pnpm measure [--save]`
 */
const PORT = 4176;
const RUNS = 3;
const PAGES = [
  '/',
  '/work/vsentinel/',
  '/work/ockhamlink/',
  '/work/data-portal/',
  '/work/tiabete/',
  '/about-this-site/',
];
const REPORTS = '.lighthouse';

/** From docs/specs/portfolio.md. Scores go to 100, times are in milliseconds. */
const BUDGETS = {
  performance: { least: 95 },
  accessibility: { least: 100 },
  'best-practices': { least: 95 },
  seo: { least: 95 },
  'largest-contentful-paint': { most: 2000 },
  'cumulative-layout-shift': { most: 0.05 },
  'total-blocking-time': { most: 200 },
} as const;

type Name = keyof typeof BUDGETS;
type Result = Record<Name, number>;

const names = Object.keys(BUDGETS) as Name[];

/** The middle value, which ignores one unlucky run. */
export const median = (values: readonly number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? Number.NaN;

/** Budgets that a result breaks, in words. */
export function broken(result: Result): string[] {
  return names.flatMap((name) => {
    const budget: { least?: number; most?: number } = BUDGETS[name];
    if (budget.least !== undefined && result[name] < budget.least)
      return [`${name} is ${result[name]}, under ${budget.least}`];
    if (budget.most !== undefined && result[name] > budget.most)
      return [`${name} is ${result[name]}, over ${budget.most}`];
    return [];
  });
}

/** A problem as GitHub shows it on the page of the run, where anyone can read it without an account. */
export const annotation = (problem: string, speed: number) =>
  `::error title=Lighthouse::${problem}. Speed of this machine: ${Math.round(speed)}`;

async function measure(
  address: string,
  port: number,
): Promise<{ result: Result; report: string; speed: number }> {
  const run = await lighthouse(address, { port, output: 'html', logLevel: 'error' });
  if (!run) throw new Error(`Lighthouse did not answer for ${address}`);
  const { categories, audits } = run.lhr;
  const value = (name: Name) =>
    categories[name]
      ? Math.round((categories[name].score ?? 0) * 100)
      : Number((audits[name]?.numericValue ?? 0).toFixed(3));
  return {
    result: Object.fromEntries(names.map((name) => [name, value(name)])) as Result,
    report: String(run.report),
    // The higher the faster. The same page blocks for longer on a slower machine.
    speed: run.lhr.environment.benchmarkIndex,
  };
}

/** Number of tests: the unit ones that pass, and the browser ones that exist. */
function countTests(): number {
  const ask = (...command: string[]) => execFileSync('pnpm', ['exec', ...command], { encoding: 'utf8' });
  const report = join(REPORTS, 'tests.json');
  ask('vitest', 'run', '--reporter=json', `--outputFile=${report}`);
  const unit: { numPassedTests: number } = JSON.parse(readFileSync(report, 'utf8'));
  const [, browser] =
    ask('playwright', 'test', '--list', '--project=chromium').match(/Total: (\d+) test/) ?? [];
  return unit.numPassedTests + Number(browser);
}

async function main() {
  const server = serve(PORT);
  const chrome = await launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ['--headless=new', '--no-sandbox'],
  });
  mkdirSync(REPORTS, { recursive: true });
  const problems: string[] = [];
  let home: Result | undefined;
  let speed = 0;
  try {
    for (const page of PAGES) {
      const runs: Awaited<ReturnType<typeof measure>>[] = [];
      for (let i = 0; i < RUNS; i++) runs.push(await measure(`http://127.0.0.1:${PORT}${page}`, chrome.port));
      const result = Object.fromEntries(
        names.map((name) => [name, median(runs.map((run) => run.result[name]))]),
      ) as Result;
      if (page === '/') home = result;
      speed = median(runs.map((run) => run.speed));
      writeFileSync(join(REPORTS, `${page.replaceAll('/', '-')}.html`), runs.at(-1)?.report ?? '');
      console.log(page, names.map((name) => `${name} ${result[name]}`).join(', '));
      problems.push(...broken(result).map((problem) => `${page}: ${problem}`));
    }
  } finally {
    chrome.kill();
    server.close();
  }

  if (home && process.argv.includes('--save')) {
    const html = readFileSync('build/client/index.html', 'utf8');
    const script = scriptsOf(html).reduce(
      (total, address) => total + gzipSync(readFileSync(join('build/client', address))).length,
      0,
    );
    const measured: Measured = {
      // Where I am, so that a run at night is not dated tomorrow. `en-CA` writes year-month-day.
      date: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Fortaleza' }),
      performance: home.performance,
      accessibility: home.accessibility,
      bestPractices: home['best-practices'],
      seo: home.seo,
      scriptKilobytes: Math.round(script / 1024),
      tests: countTests(),
    };
    writeFileSync('src/config/measured.json', `${JSON.stringify(measured, null, 2)}\n`);
    console.log('Saved in src/config/measured.json');
  }
  if (problems.length) {
    console.error(problems.join('\n'));
    if (process.env.GITHUB_ACTIONS) for (const problem of problems) console.log(annotation(problem, speed));
    process.exitCode = 1;
  }
}

if (import.meta.main) await main();
