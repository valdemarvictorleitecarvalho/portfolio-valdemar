import { describe, expect, it } from 'vitest';
import { gapsIn, scriptsOf, secretsIn, secretsInPdf, weightProblem } from './check-output';

const email = 'someone@example.com';

describe('secretsIn', () => {
  it('finds the address however it is written', () => {
    expect(secretsIn('<a href="mailto:Someone@Example.com">', email)).toEqual([
      'the email address in plain text',
    ]);
  });

  it.each(['+55 83 91234-5678', '(83) 91234-5678', '83912345678', '+5583912345678', '83 91234 5678'])(
    'finds the phone number %s',
    (phone) => {
      expect(secretsIn(`Call ${phone}.`, email)).toEqual(['a phone number']);
    },
  );

  it('does not mistake other numbers for a phone', () => {
    const page =
      '1,109 users, 250 groups, 2026-12-22, p-7c2e8a41, M240 84 324 132V228L240 276, 0.3478912345678';
    expect(secretsIn(page, email)).toEqual([]);
  });
});

/** The smallest PDF that says one line. */
const pdfSaying = (line: string) => {
  const stream = `BT /F1 12 Tf 10 50 Td (${line}) Tj ET`;
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 100]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>',
    `<</Length ${stream.length}>>stream\n${stream}\nendstream`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
  ];
  // A reader finds each object by where it starts. Without that table it warns and searches the whole file.
  let file = '%PDF-1.4\n';
  const starts = objects.map((object, i) => {
    const start = file.length;
    file += `${i + 1} 0 obj${object}endobj\n`;
    return `${String(start).padStart(10, '0')} 00000 n \n`;
  });
  const size = objects.length + 1;
  const table = `xref\n0 ${size}\n0000000000 65535 f \n${starts.join('')}`;
  return new TextEncoder().encode(
    `${file}${table}trailer<</Size ${size}/Root 1 0 R>>\nstartxref\n${file.length}\n%%EOF`,
  );
};

it('reads a PDF for a phone number, and lets a resume keep its email', async () => {
  expect(await secretsInPdf(pdfSaying('Call 83 91234-5678'))).toEqual(['a phone number']);
  expect(await secretsInPdf(pdfSaying('someone@example.com'))).toEqual([]);
});

it('refuses a PDF with no text, which could not be checked', async () => {
  expect(await secretsInPdf(pdfSaying(''))).toEqual(['no text that could be checked']);
});

it('lists each script of a page once', () => {
  const html = `<link rel="modulepreload" href="/assets/a-1.js"/><script>import "/assets/a-1.js";import('/assets/b-2.js')</script>`;
  expect(scriptsOf(html)).toEqual(['/assets/a-1.js', '/assets/b-2.js']);
});

describe('gapsIn', () => {
  const page = (languages: string[]) => `<title>Home</title><meta name="description" content="A page."/>
    <link rel="canonical" href="https://example.com/"/>
    ${languages.map((language) => `<link rel="alternate" hrefLang="${language}" href="https://example.com/"/>`).join('')}
    <meta property="og:image" content="https://example.com/og.jpg"/>`;

  it('accepts a complete page', () => {
    expect(gapsIn(page(['en', 'es', 'x-default']), ['en', 'es'])).toEqual([]);
  });

  it('finds a part that only a script would show', () => {
    const hidden = page(['en', 'x-default']).concat('<div hidden="" id="S:0"><p>Late</p></div>');
    expect(gapsIn(hidden, ['en'])).toEqual(['a part that is hidden without JavaScript']);
  });

  it('finds what is missing, and a language that is not enabled (CA8)', () => {
    expect(gapsIn('<title>Home</title>', [])).toContain('0 of canonical');
    expect(gapsIn(page(['en', 'es', 'x-default']), ['en'])).toEqual(['hreflang en, es, x-default']);
  });
});

describe('weightProblem', () => {
  it('accepts a home inside the budget', () => {
    expect(weightProblem(2, 100 * 1024)).toBeUndefined();
  });

  it('says how much over the budget the home is', () => {
    expect(weightProblem(2, 151 * 1024)).toBe(
      'The home loads 151.0 KB of JavaScript, over the 150.0 KB budget.',
    );
  });

  it('does not take a home where no script was found for a light one', () => {
    expect(weightProblem(0, 0)).toBe('The home has no script that could be weighed.');
  });
});
