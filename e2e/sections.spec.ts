import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { visit } from './live';

/** Goes down the whole page the way a person does, so that everything is drawn. */
async function readEverything(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  });
}

test('the pen turns each drawing into the real thing, and back', async ({ page }) => {
  await page.goto('/');
  const cover = page.locator('#skills .drafted-cover').first();
  const cut = () => cover.evaluate((element) => getComputedStyle(element).clipPath);

  await visit(page, '#skills .drafted');
  await page.locator('#skills-title').evaluate((title) => title.scrollIntoView({ block: 'end' }));
  await expect.poll(cut).toBe('inset(0px 0px 0px 0%)');
  await page
    .locator('#skills .drafted')
    .first()
    .evaluate((map) => map.scrollIntoView({ block: 'start' }));
  await expect.poll(cut).toBe('inset(0px 0px 0px 100%)');
});

test('the red line of the timeline follows the mouse and the keyboard', async ({ page }) => {
  // The scale grows with the years, and these places of it are the ones of 2026.
  await page.clock.setFixedTime(new Date('2026-12-22T12:00:00Z'));
  await page.goto('/');
  const line = page.getByRole('slider', { name: 'Month' });
  await visit(page, '#experience input');
  const box = await line.boundingBox();
  if (!box) throw new Error('The timeline is not on the page');

  await page.mouse.click(box.x + box.width * 0.35, box.y + box.height / 2);
  await expect(line).toHaveAttribute('aria-valuetext', /2024: /);

  const before = Number(await line.inputValue());
  await line.press('ArrowRight');
  expect(Number(await line.inputValue())).toBe(before + 1);
});

test('the scroll brings the red line to today, and leaves it where the visitor puts it (CA4)', async ({
  page,
}) => {
  // The scale grows with the years, and these places of it are the ones of 2026.
  await page.clock.setFixedTime(new Date('2026-12-22T12:00:00Z'));
  await page.goto('/');
  const line = page.getByRole('slider', { name: 'Month' });
  await visit(page, '#experience input');
  const goTo = (screens: number) =>
    page.locator('.years').evaluate((years, up) => {
      scrollTo(0, years.getBoundingClientRect().top + scrollY - innerHeight * up);
    }, screens);
  /** Where the name of the section stops being filled, and where the line is, from 0 to 1. */
  const filled = () =>
    page.locator('.years-title-filled').evaluate((title) => {
      const right = /^inset\(\S+ calc\(([\d.]+)%|^inset\(\S+ ([\d.]+)%/.exec(
        getComputedStyle(title).clipPath,
      );
      return 1 - Number(right?.[1] ?? right?.[2]) / 100;
    });
  const read = async () => {
    const [value, min, max] = await line.evaluate((input: HTMLInputElement) => [
      input.value,
      input.min,
      input.max,
    ]);
    return (Number(value) - Number(min) + 0.5) / (Number(max) - Number(min) + 1);
  };

  await goTo(0.7);
  await expect.poll(read).toBeLessThan(0.5);
  expect(await filled()).toBeCloseTo(await read(), 2);
  await goTo(0.1);
  await expect(page.locator('.experience-month li')).toContainText(['VTEX Lab', 'Computer Science, UFCG']);
  expect(await filled()).toBeCloseTo(await read(), 2);

  await line.press('ArrowLeft');
  const chosen = await line.inputValue();
  await goTo(0.7);
  await page.waitForTimeout(200);
  expect(await line.inputValue()).toBe(chosen);
});

for (const width of [320, 1024, 1440]) {
  test(`no month touches the letters of the years, ${width} pixels wide`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    for (const address of ['/', '/pt-br/', '/es/']) {
      await page.goto(address);
      await visit(page, '#experience input');
      const line = page.locator('#experience input');
      const min = Number(await line.getAttribute('min'));
      // The last year has every name of a month, and none of them is wider in another year.
      for (let month = 48; month < 60; month += 1) {
        await line.fill(String(min + month));
        const touching = await page.locator('.experience-scene').evaluate((scene) => {
          const range = document.createRange();
          range.selectNodeContents(scene.querySelector('.experience-now') as Element);
          const now = range.getBoundingClientRect();
          return [...scene.querySelectorAll('.years-name, .years-piece')].some((part) => {
            range.selectNodeContents(part);
            const box = part.matches('.years-piece')
              ? part.getBoundingClientRect()
              : range.getBoundingClientRect();
            return (
              now.left < box.right && box.left < now.right && now.top < box.bottom && box.top < now.bottom
            );
          });
        });
        expect([address, month, touching]).toEqual([address, month, false]);
      }
    }
    await page.close();
  });
}

for (const width of [390, 1440]) {
  test(`the steps are listed first, and each word leads to its step, ${width} wide (CA1)`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    await page.goto('/');
    await visit(page, '.route a');
    const words = page.locator('.route a');
    await expect(words).toHaveCount(9);
    await words.filter({ hasText: 'Split' }).click();
    await expect(page.locator('#how-split h3')).toBeInViewport();
    await page.close();
  });
}

test('every object of how I work answers the keyboard (CA2)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await visit(page, '#how-test input');

  await page.getByRole('radio', { name: 'Time to answer' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Attack through the PR text' })).toBeChecked();

  await page.getByRole('slider', { name: 'Refactor' }).press('End');
  await expect(page.getByRole('slider', { name: 'Refactor' })).toHaveValue('100');

  const tasks = page.locator('.graph-wide circle');
  await tasks.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('A02 starts after A01, B01.')).toBeVisible();

  await page.getByRole('button', { name: 'Send with a broken test' }).press('Enter');
  await expect(page.locator('.review').getByRole('status')).toContainText('It stopped at pre-push');
});

test('two lines run beside the steps of the team (CA3)', async ({ page }) => {
  await page.goto('/');
  await visit(page, '.team');
  // The second line leaves from the first one and comes back to it: both ends are on the middle of the spine.
  const [spine, fork] = await page.evaluate(() => {
    const left = (selector: string) => document.querySelector(selector)?.getBoundingClientRect().left ?? 0;
    return [left('.spine') + 1.5, left('.branch') + 1.5];
  });
  expect(Math.abs(fork - spine)).toBeLessThan(1.5);
  await expect(page.locator('.team .step')).toHaveCount(5);
});

test('the merge is held with a pointer, and pressed with a keyboard (CA5)', async ({ page }) => {
  await page.goto('/');
  await visit(page, '.tree-end button');
  const button = page.getByRole('button', { name: 'Hold to merge' });
  const merged = page.locator('.tree').getByText('Merged into main.');

  // A quick press is not enough, and the line goes back.
  await button.click();
  await page.waitForTimeout(300);
  await expect(merged).toHaveCount(0);
  await button.click({ delay: 1200 });
  await expect(merged).toBeVisible();

  await page.reload();
  await visit(page, '.tree-end button');
  await button.press('Enter');
  await expect(merged).toBeVisible();
});

test('a line of the map leads to its project', async ({ page }) => {
  await page.goto('/');
  await visit(page, '.map-line');
  await page.locator('.map-line', { hasText: 'OckhamLink' }).click();
  await page.locator('#skills').getByRole('link', { name: 'See the project' }).click();

  await expect(page).toHaveURL(/#ockhamlink$/);
  await expect(page.getByRole('article', { name: 'OckhamLink' })).toBeInViewport();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the sections have no serious accessibility violations in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await readEverything(page);

    const { violations } = await new AxeBuilder({ page })
      .include('#practice')
      .include('#experience')
      .include('#field')
      .include('#skills')
      .analyze();
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
  });
}

test('nothing makes a small phone scroll sideways, even while it is drawn', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
  });
  await page.goto('/pt-br/');
  await readEverything(page);

  const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(width).toEqual([320, 320]);
  await page.close();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the sections are finished and readable', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'How I work' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'VTEX Lab' })).toBeVisible();
    await expect(page.locator('#skills .drafted-cover').first()).toHaveCSS('clip-path', /100%\)$/);
    await expect(page.locator('#practice .bet-sentence').last()).toBeVisible();
    await expect(page.locator('#practice .findings li').last()).toBeVisible();
    await expect(page.getByRole('button', { name: '9 by hand' })).toBeVisible();
    await expect(page.getByText(/^It stopped at pre-push/).last()).toBeVisible();
    await expect(page.locator('#practice .slider')).toBeHidden();
  });
});
