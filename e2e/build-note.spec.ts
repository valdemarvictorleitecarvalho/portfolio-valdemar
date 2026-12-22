import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim().slice(0, 7);

test('the footer and the orbit tell the commit of this build (CA11)', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('contentinfo').getByRole('link', { name: commit })).toHaveAttribute(
    'href',
    new RegExp(`/commit/${commit}`),
  );
  await expect(page.locator('.stage-note').first()).toContainText(`commit ${commit}`);
  await expect(page.locator('.stage-note').first()).toContainText(
    /It is \d{1,2}:\d{2} [AP]M in Campina Grande/,
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the footer still tells the commit, without a time that would be wrong', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('contentinfo')).toContainText(`commit ${commit}`);
    await expect(page.getByRole('contentinfo')).not.toContainText('Campina Grande');
  });
});
