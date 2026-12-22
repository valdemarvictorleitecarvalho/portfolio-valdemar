import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('goes to a project with only the keyboard (CA10)', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.type('tia');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/work/tiabete/');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('Escape closes it and gives the focus back', async ({ page }) => {
  await page.goto('/pt-br/');
  const button = page.getByRole('button', { name: 'Ir para ou fazer algo' });
  await button.press('Enter');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(button).toBeFocused();
});

test('changes the theme, and answers /autofix with a plan', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.type('dark');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.type('/autofix');
  await expect(page.getByText('Your team is missing a software engineer.')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/#contact');
});

test('has no serious accessibility violations', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('ControlOrMeta+k');
  await expect(page.getByRole('option').first()).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('.palette').analyze();
  expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
});
