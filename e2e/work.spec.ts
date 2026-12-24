import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { visit } from './live';

const ready = (page: Page) =>
  expect(page.locator('section.stage')).toHaveAttribute('data-ready', '', { timeout: 15_000 });

test('the stage leads to the page of a project, and the page leads back to it', async ({ page }) => {
  await page.goto('/#vsentinel');
  await ready(page);
  await page.getByRole('link', { name: 'Read the story of VSentinel' }).click();

  await expect(page).toHaveURL('/work/vsentinel/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('VSentinel');
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await page.getByRole('link', { name: 'Back to the projects' }).click();
  await expect(page).toHaveURL('/#vsentinel');
  await expect(page.getByRole('article', { name: 'VSentinel' })).toBeInViewport();
});

test('the large screen on stage opens the page too', async ({ page }) => {
  await page.goto('/#tiabete');
  await ready(page);
  await expect
    .poll(() =>
      page.getByRole('article', { name: 'TiaBete' }).evaluate((text) => getComputedStyle(text).opacity),
    )
    .toBe('1');
  await page.waitForTimeout(600);
  const box = await page.locator('section.stage .sheet[data-project="3"][data-screen="0"]').boundingBox();
  if (!box) throw new Error('The screen is not on stage');
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height / 2);

  await expect(page).toHaveURL('/work/tiabete/');
});

test('the system can be followed step by step with the keyboard (CA10)', async ({ page }) => {
  await page.goto('/work/data-portal/');
  await page.getByRole('radio', { name: 'Asking for access' }).press('Space');
  const next = page.locator('.flow').getByRole('button');
  await next.press('Enter');

  await expect(page.locator('.flow-steps [aria-current]')).toHaveCount(1);
  await expect(next).toBeFocused();
});

test.describe('the pull request of VSentinel', () => {
  const sheet = '.review-sheet';

  test('follows the steps by the keyboard and by the scroll', async ({ page }) => {
    await page.goto('/work/vsentinel/');
    await visit(page, '.review-track');
    await page.getByRole('button', { name: /A person marks which/ }).press('Enter');
    await expect(page.locator(sheet)).toHaveAttribute('data-judged', 'true');
    await expect(page.locator('.review-score')).toContainText('found 5 of 8 defects');

    await page.locator('.review-track').evaluate((track) => {
      scrollTo(0, track.getBoundingClientRect().top + scrollY - 200);
    });
    await expect(page.locator(sheet)).toHaveAttribute('data-drawing', 'true');
  });

  test('changes its marks with the tool, and can lose a message', async ({ page }) => {
    await page.goto('/work/vsentinel/');
    await visit(page, '.review-track');
    await page.getByRole('button', { name: /A person marks which/ }).click();
    await page.getByRole('radio', { name: 'Tool C' }).press('Space');
    await expect(page.locator('.review-score')).toContainText('found 6 of 8 defects. False alarms: 3');

    await page.getByRole('radio', { name: 'When a message is lost' }).press('Space');
    await page.getByRole('button', { name: /never arrives/ }).click();
    await expect(page.locator(sheet)).toHaveAttribute('data-message', 'lost');
  });
});

test('the list of contents follows the reading', async ({ page }) => {
  await page.goto('/work/tiabete/');
  const contents = page.getByRole('navigation', { name: 'On this page' });
  await contents.getByRole('link', { name: 'Decisions' }).click();

  await expect(page).toHaveURL(/#decisions$/);
  await expect(contents.getByRole('link', { name: 'Decisions' })).toHaveAttribute('aria-current', 'true');
});

test('the next project starts from the top', async ({ page }) => {
  await page.goto('/work/vsentinel/');
  await page.locator('.work-next').click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('OckhamLink');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('the language menu keeps the visitor on the same project', async ({ page }) => {
  await page.goto('/work/tiabete/');
  await page.getByRole('button', { name: 'Language: English' }).click();
  await page.getByRole('link', { name: 'Español' }).click();

  await expect(page).toHaveURL('/es/work/tiabete/');
  await expect(page.getByRole('heading', { name: 'Decisiones', exact: true })).toBeVisible();
});

for (const [address, colorScheme] of [
  ['/work/vsentinel/', 'light'],
  ['/work/ockhamlink/', 'dark'],
  ['/es/work/data-portal/', 'light'],
  ['/pt-br/work/tiabete/', 'dark'],
] as const) {
  test(`${address} has no serious accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto(address);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
  });
}

test('a small phone does not scroll sideways', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
  });
  await page.goto('/es/work/vsentinel/');
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  });
  expect(await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])).toEqual([320, 320]);
  await page.close();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the whole story is readable', async ({ page }) => {
    await page.goto('/work/tiabete/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('TiaBete');
    await expect(page.getByText('tested with 143 users.').last()).toBeVisible();
    await expect(
      page.getByText('The home opens with the last reading, and asks for a new one.'),
    ).toBeVisible();
  });
});
