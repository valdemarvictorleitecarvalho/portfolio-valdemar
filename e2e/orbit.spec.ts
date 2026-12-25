import { expect, type Page, test } from '@playwright/test';

const names = ['VSentinel', 'OckhamLink', 'Data Portal', 'TiaBete'];
const sheet = (page: Page, name: string) =>
  page.locator('section.stage').getByRole('link', { name, exact: true });
const ready = async (page: Page) => {
  await page.goto('/');
  await expect(page.locator('section.stage')).toHaveAttribute('data-ready', '', { timeout: 15_000 });
};
/** Back to the orbit, with the picture settled. */
const backToOrbit = async (page: Page) => {
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(1000);
};
/** Name of the project whose text is on screen. */
const onStage = (page: Page) =>
  page.evaluate(() => {
    const texts = [...document.querySelectorAll<HTMLElement>('[data-project-text]')];
    return texts.find((text) => Number(getComputedStyle(text).opacity) > 0.9)?.querySelector('h3')
      ?.textContent;
  });
/** A point where a sheet can be seen and pressed, or null while it is behind something. */
const pointOn = (page: Page, project: number, screen: number) =>
  page.evaluate(
    ([project, screen]) => {
      const element = document.querySelector(
        `section.stage .sheet[data-project="${project}"][data-screen="${screen}"]`,
      );
      const box = element?.getBoundingClientRect();
      if (!element || !box) return null;
      for (const [across, down] of [
        [0.5, 0.5],
        [0.25, 0.25],
        [0.75, 0.75],
        [0.25, 0.75],
        [0.75, 0.25],
      ] as const) {
        const point = { x: box.x + box.width * across, y: box.y + box.height * down };
        const inside = point.x > 4 && point.x < innerWidth - 4 && point.y > 70 && point.y < innerHeight - 4;
        if (inside && document.elementFromPoint(point.x, point.y)?.closest('.sheet') === element)
          return point;
      }
      return null;
    },
    [project, screen] as const,
  );

test('projects pass behind and in front of the head', async ({ page }) => {
  await ready(page);
  const layers = await page.locator('section.stage').evaluate((stage) => {
    const layer = (element: Element | null) => Number(element && getComputedStyle(element).zIndex);
    const head = layer(stage.querySelector('canvas'));
    const sheets = [...stage.querySelectorAll('.sheet')].map(layer);
    return { behind: sheets.filter((z) => z < head).length, before: sheets.filter((z) => z > head).length };
  });

  expect(layers.behind).toBeGreaterThan(2);
  expect(layers.before).toBeGreaterThan(2);
});

test('the introduction stays readable while the orbit turns', async ({ page }) => {
  await ready(page);
  for (let turn = 0; turn < 5; turn++) {
    const over = await page.evaluate(() => {
      const words = document.querySelector('[data-intro] p')?.getBoundingClientRect();
      if (!words) throw new Error('There is no introduction');
      return [...document.querySelectorAll<HTMLElement>('section.stage .sheet')].filter((sheet) => {
        const { left, right, top, bottom } = sheet.getBoundingClientRect();
        const covers = left < words.right && right > words.left && top < words.bottom && bottom > words.top;
        return covers && Number(sheet.style.opacity) > 0.35;
      }).length;
    });
    expect(over).toBe(0);
    await page.mouse.move(1100, 300);
    await page.mouse.down();
    await page.mouse.move(950, 300, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(700);
  }
});

test('the visitor can stop what moves by itself, and it stays stopped', async ({ page }) => {
  await ready(page);
  await page.locator('section.stage').getByRole('button', { name: 'Stop the movement' }).click();
  await page.mouse.move(700, 80);
  await page.waitForTimeout(1200);
  const where = () =>
    page
      .locator('section.stage .sheet')
      .evaluateAll((sheets) => sheets.map((sheet) => (sheet as HTMLElement).style.transform));
  const before = await where();
  await page.waitForTimeout(500);
  expect(await where()).toEqual(before);

  await page.reload();
  await expect(
    page.locator('section.stage').getByRole('button', { name: 'Start the movement' }),
  ).toBeVisible();
});

test('every screen in the orbit opens its own project', async ({ page }) => {
  test.setTimeout(120_000);
  await ready(page);
  const screens = await page
    .locator('section.stage .sheet')
    .evaluateAll((sheets) =>
      sheets.map((element) => [
        Number((element as HTMLElement).dataset.project),
        Number((element as HTMLElement).dataset.screen),
      ]),
    );
  const opened: string[] = [];
  for (const [project = 0, screen = 0] of screens) {
    const point = await pointOn(page, project, screen);
    if (!point) continue;
    // Seen from outside, the head covers part of the sheets behind it. A press there is for the face.
    const covered = await page.evaluate(
      ([project, screen]) =>
        Number(
          document.querySelector<HTMLElement>(
            `section.stage .sheet[data-project="${project}"][data-screen="${screen}"]`,
          )?.style.zIndex,
        ) < 3,
      [project, screen],
    );
    if (covered) continue;
    await page.mouse.move(point.x, point.y, { steps: 3 });
    await page.mouse.down();
    await page.waitForTimeout(80);
    await page.mouse.up();
    await expect
      .poll(() => onStage(page), { message: `screen ${screen} of project ${project}` })
      .toBe(names[project]);
    opened.push(`${project}.${screen}`);
    await backToOrbit(page);
  }
  // The others are behind the head, or faded next to the introduction.
  expect(opened.length).toBeGreaterThan(3);
});

test('a sheet pressed right after a throw is the one that opens', async ({ page }) => {
  test.setTimeout(90_000);
  await ready(page);
  let pressed = 0;
  for (const throwBy of [140, -180, 90, -120]) {
    await page.mouse.move(700, 700);
    await page.mouse.down();
    await page.mouse.move(700 + throwBy, 704, { steps: 4 });
    await page.mouse.up();

    // The visitor goes for a screen that is in front at this moment, while the orbit still glides. A fixed place
    // would not do: where the sheets pass depends on the size of the window.
    const point = await page.evaluate(() => {
      for (const sheet of document.querySelectorAll<HTMLElement>('section.stage .sheet')) {
        const { left, top, width, height } = sheet.getBoundingClientRect();
        const middle = { x: left + width / 2, y: top + height / 2 };
        if (Number(sheet.style.zIndex) >= 3 && sheet.contains(document.elementFromPoint(middle.x, middle.y)))
          return middle;
      }
      return null;
    });
    if (!point) continue;
    await page.mouse.move(point.x, point.y, { steps: 6 });
    await page.waitForTimeout(350);
    const aimed = await page.evaluate(({ x, y }) => {
      const under = document.elementFromPoint(x, y)?.closest<HTMLElement>('.sheet');
      return under ? Number(under.dataset.project) : null;
    }, point);
    if (aimed === null) continue;
    await page.mouse.down();
    await page.waitForTimeout(120);
    await page.mouse.up();
    await expect.poll(() => onStage(page)).toBe(names[aimed]);
    pressed++;
    await backToOrbit(page);
  }
  // A throw may leave the place empty, but not all of them: then nothing was checked.
  expect(pressed).toBeGreaterThan(0);
});

test('dragging spins the orbit and does not open a project', async ({ page }) => {
  await ready(page);
  const place = async () => (await sheet(page, 'OckhamLink').boundingBox())?.x ?? 0;
  const start = await place();

  await page.mouse.move(200, 480);
  await page.mouse.down();
  await page.mouse.move(520, 490, { steps: 8 });
  await page.mouse.up();

  expect(Math.abs((await place()) - start)).toBeGreaterThan(100);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('with the keyboard, the lens goes to each project in order and Enter opens it (CA13)', async ({
  page,
}) => {
  await ready(page);
  await page.getByRole('button', { name: 'Switch to dark theme' }).focus();

  for (const name of names) {
    await page.keyboard.press('Tab');
    await expect(sheet(page, name)).toBeFocused();
    await expect
      .poll(async () => {
        const box = await sheet(page, name).boundingBox();
        const lens = await page.locator('section.stage .stage-lens').boundingBox();
        if (!box || !lens) return Number.POSITIVE_INFINITY;
        const across = lens.x + lens.width / 2 - box.x - box.width / 2;
        return Math.hypot(across, lens.y + lens.height / 2 - box.y - box.height / 2);
      })
      .toBeLessThan(30);
  }

  await page.keyboard.press('Enter');
  await expect.poll(() => onStage(page)).toBe('TiaBete');
});

test('the lens shows the real screen of a project', async ({ page }) => {
  await ready(page);
  await sheet(page, 'VSentinel').focus();
  await page.keyboard.press('Shift');
  await page.waitForTimeout(900);

  const { opening, width, height } = await sheet(page, 'VSentinel').evaluate((element) => ({
    opening: getComputedStyle(element.querySelector('.sheet-real') as Element).clipPath,
    width: (element as HTMLElement).offsetWidth,
    height: (element as HTMLElement).offsetHeight,
  }));
  const [, x = 0, y = 0] = opening.match(/ellipse\(.* at ([\d.-]+)px ([\d.-]+)px\)/)?.map(Number) ?? [];
  expect(Math.abs(x - width / 2)).toBeLessThan(width * 0.1);
  expect(Math.abs(y - height / 2)).toBeLessThan(height * 0.1);
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('there is no orbit, only the list (CA5)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.stage .sheet')).toHaveCount(0);
    for (const name of names) await expect(page.getByRole('article', { name })).toBeVisible();
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('a finger that rests on the face takes the lens, and the page stays still', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can be told to move a finger');
    await page.goto('/');
    const face = await page.getByRole('img', { name: 'Portrait of Valdemar Carvalho' }).boundingBox();
    if (!face) throw new Error('There is no face');
    const from = { x: face.x + face.width * 0.4, y: face.y + face.height * 0.4 };
    const to = { x: from.x + 70, y: from.y + 100 };
    /** How far the middle of the lens is from where the finger ended. */
    const missedBy = () =>
      page
        .locator('.stage-lens')
        .first()
        .evaluate((ring, finger) => {
          const { x, y, width, height } = ring.getBoundingClientRect();
          return Math.hypot(x + width / 2 - finger.x, y + height / 2 - finger.y);
        }, to);
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: { x: number; y: number }) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });

    // The stage listens once the letters of the face are drawn.
    await expect
      .poll(async () => {
        await touch('touchStart', from);
        await page.waitForTimeout(500);
        for (let i = 1; i <= 10; i++) {
          await touch('touchMove', { x: from.x + 7 * i, y: from.y + 10 * i });
        }
        await page.waitForTimeout(700);
        const off = await missedBy();
        await touch('touchEnd');
        return off;
      })
      .toBeLessThan(15);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
});
