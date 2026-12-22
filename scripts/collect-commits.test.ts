import { describe, expect, it } from 'vitest';
import { readableMessages } from './collect-commits';

describe('readableMessages', () => {
  it('keeps the first line of real work, once, in letters the portrait font has', () => {
    expect(
      readableMessages([
        'feat(redirect): add error & loading components\n\nlong body',
        "Merge branch 'main' of https://github.com/someone/repo",
        'Merge pull request #3 from someone/branch',
        'fix(cd): frontend url',
        'fix(cd): frontend url',
        'docs: descrição da órbita 🚀',
      ]),
    ).toEqual([
      'feat(redirect): add error & loading components',
      'fix(cd): frontend url',
      'docs: descricao da orbita',
    ]);
  });
});
