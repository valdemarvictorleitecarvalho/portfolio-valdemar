import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { extractText, getDocumentProxy } from 'unpdf';
import { enabledLocales, locales } from '../src/config/locales.ts';
import { addresses } from '../src/config/pages.ts';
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

/**
 * What must never be in a published PDF. A resume is there to give the address, so only the phone number is looked
 * for. A PDF with no text, such as a scanned one, is refused: nothing in it could be checked.
 */
export async function secretsInPdf(bytes: Uint8Array): Promise<string[]> {
  const { text } = await extractText(await getDocumentProxy(bytes), { mergePages: true });
  if (!text.trim()) return ['no text that could be checked'];
  return PHONE.test(text) ? ['a phone number'] : [];
}

/** Scripts that a page asks for before anything is clicked. */
export const scriptsOf = (html: string): string[] => [
  ...new Set([...html.matchAll(/["'](\/assets\/[^"']+\.js)["']/g)].map(([, address = '']) => address)),
];

/** Why the first load of the home is refused, if it is. No script found means that nothing was weighed. */
export function weightProblem(scripts: number, bytes: number): string | undefined {
  if (!scripts) return 'The home has no script that could be weighed.';
  if (bytes > SCRIPT_BUDGET)
    return `The home loads ${kilobytes(bytes)} of JavaScript, over the ${kilobytes(SCRIPT_BUDGET)} budget.`;
  return undefined;
}

const kilobytes = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

/** What is missing from a page for search engines and shared links, and any language that should not be there. */
export function gapsIn(html: string, languages: readonly string[]): string[] {
  const gaps: string[] = [];
  const need = (name: string, pattern: RegExp) => {
    const { length } = [...html.matchAll(new RegExp(pattern, 'g'))];
    if (length !== 1) gaps.push(`${length} of ${name}`);
  };
  need('title', /<title>[^<]+<\/title>/);
  need('description', /<meta name="description" content="[^"]+"/);
  need('canonical', /<link rel="canonical" href="https?:[^"]+"/);
  need('image to share', /<meta property="og:image" content="https?:[^"]+"/);
  // React hides what it sends late, and only a script would show it.
  if (/<div hidden="" id="S:/.test(html)) gaps.push('a part that is hidden without JavaScript');
  const found = [...html.matchAll(/rel="alternate" hreflang="([^"]+)"/gi)].map(([, language]) => language);
  if (found.toString() !== [...languages, 'x-default'].toString()) gaps.push(`hreflang ${found.join(', ')}`);
  return gaps;
}

async function check() {
  const problems: string[] = [];
  const email = atob(owner.encodedEmail);
  const files = readdirSync(OUTPUT, { recursive: true, encoding: 'utf8' }).filter((name) =>
    /\.(html|js|css|data|json|xml|txt|svg)$/.test(name),
  );
  for (const name of files) {
    const text = readFileSync(join(OUTPUT, name), 'utf8');
    for (const secret of secretsIn(text, email)) problems.push(`${name} has ${secret}.`);
  }

  const documents = readdirSync(OUTPUT, { recursive: true, encoding: 'utf8' }).filter((name) =>
    name.endsWith('.pdf'),
  );
  for (const name of documents) {
    const found = await secretsInPdf(new Uint8Array(readFileSync(join(OUTPUT, name))));
    for (const secret of found) problems.push(`${name} has ${secret}.`);
  }

  const languages = enabledLocales.map((locale) => locales[locale].lang);
  for (const address of addresses()) {
    const html = readFileSync(join(OUTPUT, address, 'index.html'), 'utf8');
    for (const gap of gapsIn(html, languages)) problems.push(`${address} has ${gap}.`);
  }

  const home = readFileSync(join(OUTPUT, 'index.html'), 'utf8');
  const scripts = scriptsOf(home);
  const weight = scripts.reduce(
    (total, address) => total + gzipSync(readFileSync(join(OUTPUT, address))).length,
    0,
  );
  const problem = weightProblem(scripts.length, weight);
  if (problem) problems.push(problem);

  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(
    `${files.length + documents.length} files without private data. The home loads ${kilobytes(weight)} of JavaScript, of ${kilobytes(SCRIPT_BUDGET)}.`,
  );
}

if (import.meta.main) await check();
