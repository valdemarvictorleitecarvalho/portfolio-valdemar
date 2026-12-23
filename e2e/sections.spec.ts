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

/** How far the plugged tool is from the port, in pixels. */
const fromPort = (page: Page) =>
  page.evaluate(() => {
    const port = document.querySelector('.port-socket')?.getBoundingClientRect();
    const tool = document.querySelector('[data-plugged] > .port-plug')?.getBoundingClientRect();
    if (!port || !tool) return Number.POSITIVE_INFINITY;
    return Math.hypot(port.left - tool.left, port.top + port.height / 2 - tool.top - tool.height / 2);
  });

test('a tool lands in the port, pressed or dragged', async ({ page }) => {
  await page.goto('/');
  await visit(page, '.port');
  await page.locator('.port-plug', { hasText: 'Greptile' }).click();
  await expect.poll(() => fromPort(page)).toBeLessThan(2);

  const tool = page.locator('.port-plug', { hasText: 'Gemini' });
  /** Carries the tool to a place measured from the middle of the port. */
  const carry = async (across: number) => {
    // It waits for the tool to stop, which matters when it is still going back. It can also scroll the page.
    await tool.hover();
    const port = await page.locator('.port-socket').evaluate((socket) => {
      const { left, top, height } = socket.getBoundingClientRect();
      return { x: left, y: top + height / 2 };
    });
    await page.mouse.down();
    await page.mouse.move(port.x + across, port.y, { steps: 5 });
    await page.mouse.up();
  };

  // Left far from the port, it goes back, and what was plugged stays.
  await carry(-300);
  await expect(page.getByRole('radio', { name: 'Greptile' })).toBeChecked();
  await carry(30);
  await expect(page.getByRole('radio', { name: 'Gemini' })).toBeChecked();
  await expect.poll(() => fromPort(page)).toBeLessThan(2);
});

for (const width of [320, 768, 1024, 1440]) {
  test(`the tool in the port touches no other, ${width} pixels wide`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    for (const address of ['/', '/pt-br/', '/es/']) {
      await page.goto(address);
      await visit(page, '.port');
      const touching = await page.locator('.port').evaluate((board) => {
        const [plugged, ...others] = [...board.querySelectorAll('.port-plug')].map((tool) =>
          tool.getBoundingClientRect(),
        );
        return others.some(
          (box) =>
            plugged &&
            plugged.left < box.right &&
            box.left < plugged.right &&
            plugged.top < box.bottom &&
            box.top < plugged.bottom,
        );
      });
      expect([address, touching]).toEqual([address, false]);
    }
    await page.close();
  });
}

for (const width of [320, 1440]) {
  test(`the pen corrects the line that decided the test, ${width} pixels wide (CA5)`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto('/');
    await visit(page, '.bench button');
    /** Whether the mark is over the line, and inside the page. */
    const over = (kind: string) =>
      page.locator(`.bench .mark[data-kind="${kind}"]`).evaluate((mark) => {
        const line = mark.closest('.code-line') as HTMLElement;
        const [pen, text] = [mark.getBoundingClientRect(), line.getBoundingClientRect()];
        const middle = pen.top + pen.height / 2;
        return {
          line: line.textContent?.trim(),
          over: middle > text.top - 4 && middle < text.bottom && pen.right <= innerWidth && pen.left >= 0,
        };
      });
    const expectation = "expect(reviewer.asked).toEqual(['PR 42']);";

    await page.getByRole('button', { name: 'Run the test' }).click();
    expect(await over('circle')).toEqual({ line: expectation, over: true });
    await page.getByRole('button', { name: 'Write the code' }).click();
    await expect(page.locator('.bench .mark')).toHaveCount(0);
    await page.getByRole('button', { name: 'Run it again' }).click();
    expect(await over('tick')).toEqual({ line: expectation, over: true });
    await page.close();
  });
}

test('the merge is held with a pointer, and pressed with a keyboard (CA6)', async ({ page }) => {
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
    await expect(page.locator('#practice .code').first()).toBeVisible();
  });
});
