import { expect, test } from '@playwright/test';

const finale = '.finale .stage';

test('the header goes to the contact, and the closing scene is finished', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Contact' }).click();

  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole('heading', { name: 'Write to me' })).toBeInViewport();
  await expect(page.locator(finale)).toHaveAttribute('data-ready', '');
  // Every project in orbit is the real screen, with no drawing left.
  await expect(page.locator(`${finale} .sheet-real`).first()).toHaveCSS('clip-path', 'none');
});

test('the address is on the page, ready to copy', async ({ page, context, browserName }) => {
  test.skip(browserName === 'firefox', 'Firefox has no permission to read the clipboard in tests');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#contact');
  const address = page.locator('#contact').getByRole('link', { name: /@/ });
  await page.getByRole('button', { name: 'Copy email' }).click();

  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await address.textContent());
});

test('a project of the closing scene still opens itself', async ({ page }) => {
  await page.goto('/#contact');
  await expect(page.locator(finale)).toHaveAttribute('data-ready', '');
  await page.waitForTimeout(500);

  // Any point where the browser shows a sheet and not the head.
  const target = await page.evaluate(() => {
    for (const sheet of document.querySelectorAll<HTMLElement>('.finale .sheet')) {
      const { left, top, width, height } = sheet.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      const onTop = Number(sheet.style.zIndex) > 3 && Number(sheet.style.opacity) > 0.9;
      if (onTop && sheet.contains(document.elementFromPoint(x, y)))
        return { x, y, to: sheet.getAttribute('href') };
    }
  });
  if (!target) throw new Error('No sheet is in front');
  await page.mouse.move(target.x, target.y);
  await page.mouse.click(target.x, target.y);
  await expect(page).toHaveURL(new RegExp(`${target.to}$`));
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the other ways to reach me still work', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#contact').getByRole('link', { name: 'LinkedIn' })).toBeVisible();
    await expect(page.getByText(/only shows up with JavaScript/)).toBeVisible();
  });
});
