import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { owner } from '../src/config/site.ts';

const OUTPUT = 'build/client';
/** Budget of the first load of the home, in bytes after gzip. See docs/specs/portfolio.md. */
const SCRIPT_BUDGET = 150 * 1024;

/** A Brazilian phone number, with or without the country code and in any usual format. */
const PHONE = /(?<![\d.])(?:\+?55[\s.-]?)?\(?[1-9]\d\)?[\s.-]?9\d{4}[\s.-]?\d{4}(?!\.?\d)/;

/** What must never be in a published file, by name. It returns the ones that were found. */
export function secretsIn(text: string, email: string): string[] {
  const found: string[] = [];
  if (text.toLowerCase().includes(email.toLowerCase())) found.push('the email address in plain text');
  if (PHONE.test(text)) found.push('a phone number');
  return found;
}

/** Scripts that a page asks for before anything is clicked. */
export const scriptsOf = (html: string): string[] => [
  ...new Set([...html.matchAll(/["'](\/assets\/[^"']+\.js)["']/g)].map(([, address = '']) => address)),
];

function check() {
  const problems: string[] = [];
  const email = atob(owner.encodedEmail);
  const files = readdirSync(OUTPUT, { recursive: true, encoding: 'utf8' }).filter((name) =>
    /\.(html|js|css|data|json|xml|txt|svg)$/.test(name),
  );
  for (const name of files) {
    const text = readFileSync(join(OUTPUT, name), 'utf8');
    for (const secret of secretsIn(text, email)) problems.push(`${name} has ${secret}.`);
  }

  const home = readFileSync(join(OUTPUT, 'index.html'), 'utf8');
  const weight = scriptsOf(home).reduce(
    (total, address) => total + gzipSync(readFileSync(join(OUTPUT, address))).length,
    0,
  );
  const [size, budget] = [weight, SCRIPT_BUDGET].map((bytes) => `${(bytes / 1024).toFixed(1)} KB`);
  if (weight > SCRIPT_BUDGET)
    problems.push(`The home loads ${size} of JavaScript, over the ${budget} budget.`);

  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(
    `${files.length} files without private data. The home loads ${size} of JavaScript, of ${budget}.`,
  );
}

if (import.meta.main) check();
