import { describe, expect, it } from 'vitest';
import { scriptsOf, secretsIn } from './check-output';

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

it('lists each script of a page once', () => {
  const html = `<link rel="modulepreload" href="/assets/a-1.js"/><script>import "/assets/a-1.js";import('/assets/b-2.js')</script>`;
  expect(scriptsOf(html)).toEqual(['/assets/a-1.js', '/assets/b-2.js']);
});
