import { expect, test } from '@playwright/test';

test.describe('with a browser in Portuguese', () => {
  test.use({ locale: 'pt-BR' });

  test('the first visit lands on the Portuguese page (CA6)', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL('/pt-br/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.getByText(/^Engenheiro de software\./)).toBeVisible();
  });

  test('choosing English is remembered on the next visit', async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));

    await page.goto('/');
    await page.getByRole('button', { name: 'Idioma: Português' }).click();
    await page.getByRole('link', { name: 'English' }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Valdemar Carvalho, software engineer');
    await expect(page.getByRole('link', { name: 'Português' })).toBeHidden();

    await page.goto('/');
    await expect(page).toHaveURL('/');
    expect(problems).toEqual([]);
  });
});

test('a direct link keeps its own language (CA6)', async ({ page }) => {
  await page.goto('/pt-br/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
});

test('the menu works with the keyboard and closes with Escape', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Language: English' });
  const portuguese = page.getByRole('link', { name: 'Português' });

  await button.press('Enter');
  await expect(portuguese).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(portuguese).toBeHidden();
  await expect(button).toBeFocused();

  await button.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(portuguese).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/pt-br/');
});

test('Spanish stays out until it is reviewed (CA8)', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Language: English' }).click();

  await expect(page.getByRole('link', { name: 'Español' })).toHaveCount(0);
  expect((await request.get('/es/')).status()).toBe(404);
});
