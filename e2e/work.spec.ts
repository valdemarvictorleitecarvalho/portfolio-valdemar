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
  await page.goto('/work/tiabete/');
  await visit(page, '.trace');
  await page.getByRole('radio', { name: 'The sensor does not answer' }).press('Space');
  const next = page.locator('.trace > .word');
  await next.press('Enter');

  await expect(page.locator('.trace-steps [aria-current]')).toHaveCount(1);
  await expect(next).toBeFocused();
});

test.describe('the line of TiaBete', () => {
  test('puts the day on one line, and reads an hour of it', async ({ page }) => {
    await page.goto('/work/tiabete/');
    await visit(page, '.day');
    await expect(page.locator('.day-read')).toContainText('written somewhere else');
    await page.getByRole('button', { name: 'On the same day' }).press('Enter');
    await expect(page.locator('.day-read')).toContainText('28 g of carbohydrate at lunch');
    await page.getByRole('slider', { name: 'Go through the day' }).press('Home');
    await expect(page.locator('.day-read')).toContainText('before the first meal');
  });

  test('compares the reading, and chooses where it comes from (CA2)', async ({ page }) => {
    await page.goto('/work/tiabete/');
    await visit(page, '.meter');
    await page.getByRole('slider', { name: 'The reading' }).press('End');
    await expect(page.locator('.meter-status')).toHaveText('High');

    await visit(page, '.sources');
    const answer = page.locator('.sources [aria-current]');
    await expect(answer).toHaveText('Saved on the phone');
    await page.getByRole('slider', { name: /Open the app/ }).fill('7');
    await expect(answer).toHaveText('Sensor');
    await page.getByRole('button', { name: 'Turn the sensor off' }).press('Enter');
    await expect(answer).toHaveText('Written by hand');
  });

  test('leaves the ratio empty, and sends what the pantry allows (CA3, CA4)', async ({ page }) => {
    await page.goto('/work/tiabete/');
    await visit(page, '.pantry');
    await page.getByRole('button', { name: 'By meal' }).press('Enter');
    await expect(page.locator('.ratio input')).toHaveCount(4);
    for (const field of await page.locator('.ratio input').all()) await expect(field).toHaveValue('');

    await expect(page.locator('.kitchen-phone li')).toHaveCount(1);
    await page.getByRole('button', { name: 'carrot' }).press('Enter');
    await expect(page.locator('.kitchen-phone li')).toHaveCount(3);
  });

  test('keeps every name straight and the day on one line with reduced motion (CA6)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/work/tiabete/');
    await visit(page, '.day');
    await expect(page.locator('.day-chart')).toHaveAttribute('data-joined', 'true');
    await expect(page.locator('.wave-letter[data-out]')).toHaveCount(0);
    await expect(page.locator('.ruler-strokes[data-waiting]')).toHaveCount(0);
    await expect(page.locator('.ruler-strokes i[data-in]')).toHaveCount(102);
  });

  test('keeps the loose meals inside the day, apart from each other, on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/es/work/tiabete/');
    await visit(page, '.day');
    const boxes = await page.locator('.day-meal').evaluateAll((all) =>
      all.map((meal) => {
        const { left, right } = meal.getBoundingClientRect();
        return { left, right };
      }),
    );
    expect(boxes[0]?.left).toBeGreaterThanOrEqual(0);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i]?.left).toBeGreaterThanOrEqual(boxes[i - 1]?.right ?? 0);
    }
  });

  test('a small phone does not scroll sideways (CA7)', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
    await page.goto('/es/work/tiabete/');
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.close();
  });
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

test.describe('the razor of OckhamLink', () => {
  test('cuts the long address by the keyboard, and shows where the link leads (CA3)', async ({ page }) => {
    await page.goto('/work/ockhamlink/');
    await visit(page, '.razor');
    const blade = page.getByRole('slider', { name: 'Run the razor' });
    await blade.press('End');
    await expect(page.locator('.razor-short')).toHaveText('ockham.link/heUBvQ');
    await expect(page.locator('.razor-short')).toBeVisible();
    await blade.press('Home');
    await expect(page.locator('.razor-short')).toBeHidden();

    await blade.press('End');
    await page.getByRole('button', { name: 'See where it leads' }).press('Enter');
    await expect(page.locator('.razor-peek')).toHaveAttribute('data-open', 'true');
  });

  test('shortens an address once, and answers what it cannot take (CA1, CA2)', async ({ page }) => {
    await page.goto('/work/ockhamlink/');
    await visit(page, '.bench');
    const cut = page.getByRole('button', { name: 'Cut', exact: true });
    await cut.press('Enter');
    await expect(page.locator('.bench-trace li')).toHaveCount(4);
    await expect(page.locator('.bench-counter')).toContainText('1044');
    await expect(page.locator('.bench-memory li')).toHaveCount(4);

    await cut.click();
    await expect(page.locator('.bench-trace')).toContainText('The counter does not move.');
    await page.getByRole('button', { name: 'Open a code that does not exist' }).click();
    await expect(page.locator('.bench-trace')).toContainText('the link does not exist');
    await page.getByRole('textbox', { name: 'A long address' }).fill('nothing');
    await cut.click();
    await expect(page.locator('.bench-trace')).toContainText('complete address');
  });

  test('moves the blade between the screens from any height of the picture', async ({ page }) => {
    await page.goto('/work/ockhamlink/');
    await visit(page, '.split-frame');
    const frame = page.locator('.split-frame');
    await frame.evaluate((element) => element.scrollIntoView({ block: 'center' }));
    const box = await frame.boundingBox();
    if (!box) throw new Error('There are no screens');
    const at = () => page.locator('.split-range').evaluate((input: HTMLInputElement) => input.valueAsNumber);

    for (const height of [0.1, 0.5, 0.9]) {
      const y = box.y + box.height * height;
      await page.mouse.move(box.x + box.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.9, y, { steps: 5 });
      expect(await at(), `dragging at ${height} of the height`).toBeGreaterThan(80);
      await page.mouse.move(box.x + box.width * 0.1, y, { steps: 5 });
      expect(await at(), `dragging at ${height} of the height`).toBeLessThan(20);
      await page.mouse.up();
    }
  });

  test('keeps the counter inside its column', async ({ page }) => {
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/work/ockhamlink/');
      const [digits, column] = await Promise.all(
        ['.bench-digits', '.bench-hand'].map((part) => page.locator(part).boundingBox()),
      );
      expect((digits?.x ?? 0) + (digits?.width ?? 0)).toBeLessThanOrEqual(
        (column?.x ?? 0) + (column?.width ?? 0),
      );
    }
  });

  test('has every cut made with reduced motion (CA4)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/work/ockhamlink/');
    await visit(page, '.razor');
    await expect(page.locator('.razor-short')).toBeVisible();
    await expect(page.locator('.razor-long > span').last()).toHaveAttribute('data-fallen', '');
    await expect(page.locator('.cut-excess > span').first()).toHaveCSS('opacity', '0');
  });

  test('can be read without JavaScript (CA4)', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto('/work/ockhamlink/');
    await expect(page.getByRole('heading', { name: 'Decisions', exact: true })).toBeVisible();
    await expect(page.locator('.razor-long')).toBeVisible();
    await expect(page.locator('.razor-short')).toBeVisible();
    await expect(page.locator('.bench-trace li')).toHaveCount(4);
    await expect(page.locator('.bench form')).toBeHidden();
    await page.close();
  });

  test('a small phone does not scroll sideways (CA5)', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
    await page.goto('/es/work/ockhamlink/');
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.close();
  });
});

test.describe('the covered table of Data Portal', () => {
  const vault = '.vault';

  test('opens to the group by the keyboard alone, and keeps the focus (CA2, CA3)', async ({ page }) => {
    await page.goto('/work/data-portal/');
    await visit(page, vault);
    const press = async (name: string) => {
      const control = page.getByRole('button', { name, exact: true });
      await expect(control).toBeFocused();
      await control.press('Enter');
    };
    await expect(page.locator('.vault td b').first()).toBeHidden();
    await page.getByRole('button', { name: 'Request access', exact: true }).press('Enter');
    await press('See the suggested groups');
    await press('Ask to join sales_readers');
    await expect(page.getByRole('textbox', { name: /Why do you need to join/ })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.vault-state')).toHaveText('Pending');
    await press('Approve as that colleague');

    await expect(page.locator('.vault-state')).toHaveText('Granted');
    await expect(page.locator('.vault-opened li')).toHaveCount(14);
    await expect(page.locator('.vault td b').first()).toBeVisible();
    await press('Start again');
    await expect(page.getByRole('button', { name: 'Request access', exact: true })).toBeFocused();
  });

  test('opens one table when only it is asked for, and waits for a reason (CA2)', async ({ page }) => {
    await page.goto('/work/data-portal/');
    await visit(page, vault);
    await page.getByRole('button', { name: 'Request access', exact: true }).click();
    await page.getByRole('button', { name: 'Ask for this table only' }).click();
    const reason = page.getByRole('textbox', { name: /Why do you need/ });
    await reason.fill(' ');
    await reason.press('Enter');
    await expect(page.locator('.vault-state')).toHaveText('No access');
    await reason.fill('A report');
    await reason.press('Enter');
    await page.getByRole('button', { name: 'Approve as that colleague' }).click();

    await expect(page.locator('.vault-opened li')).toHaveCount(1);
  });

  test('finds one table among many, once the typing stops (CA1)', async ({ page }) => {
    await page.goto('/work/data-portal/');
    await visit(page, '.catalog');
    await page.getByRole('button', { name: /Search for the daily/ }).click();
    await expect(page.locator('.catalog output')).toHaveText('1 table');
    await page.getByRole('searchbox').fill('nothing');
    await expect(page.locator('.catalog output')).toHaveText('No table with that name.');
  });

  test('shows the table it found, even on a narrow screen (R3)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/work/data-portal/');
    await visit(page, '.catalog');
    await page.getByRole('button', { name: /Search for the daily/ }).click();
    const [wall, found] = await Promise.all(
      ['.catalog-names', '.catalog-names > [data-target]'].map((part) => page.locator(part).boundingBox()),
    );
    expect(found?.y).toBeGreaterThanOrEqual(wall?.y ?? 0);
    expect((found?.y ?? 0) + (found?.height ?? 0)).toBeLessThanOrEqual((wall?.y ?? 0) + (wall?.height ?? 0));
  });

  test('stops the answer where it is, and keeps the focus', async ({ page }) => {
    await page.goto('/work/data-portal/');
    await visit(page, vault);
    await page.getByRole('button', { name: 'Request access', exact: true }).click();
    await page.getByRole('button', { name: 'See the suggested groups' }).click();
    await page.getByRole('button', { name: 'Stop', exact: true }).press('Enter');
    await expect(page.getByRole('button', { name: 'Ask to join sales_readers' })).toBeFocused();
    await page.waitForTimeout(600);
    await expect(page.locator('.vault .answer')).not.toContainText('store_analytics');
  });

  test('starts again in another language', async ({ page }) => {
    await page.goto('/work/data-portal/');
    await visit(page, vault);
    await page.getByRole('button', { name: 'Request access', exact: true }).click();
    await page.getByRole('button', { name: 'Ask for this table only' }).click();
    await page.getByRole('button', { name: 'Language: English' }).click();
    await page.getByRole('link', { name: 'Español' }).click();

    await expect(page).toHaveURL('/es/work/data-portal/');
    await expect(page.getByRole('button', { name: 'Pedir acceso', exact: true })).toBeVisible();
  });

  test('asks for the list again after twenty minutes or a request (CA5)', async ({ page }) => {
    await page.goto('/work/data-portal/');
    await visit(page, '.toy-clock');
    const minutes = page.getByRole('slider', { name: /Come back to the list/ });
    const clock = page.locator('.toy-clock');
    await minutes.fill('25');
    await expect(clock).toContainText('The twenty minutes are over.');
    await minutes.fill('5');
    await expect(clock).toContainText('The list comes from memory.');
    await page.getByRole('button', { name: 'Ask for access before coming back' }).click();
    await expect(clock).toContainText('cleared what was kept');
  });

  test('covers no name with reduced motion (CA7)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/work/data-portal/');
    await visit(page, vault);
    const cover = await page
      .locator('#how .covered-name')
      .evaluate((name) => getComputedStyle(name, '::after').translate);
    expect(cover).toContain('101%');
  });

  test('can be read without JavaScript (CA7)', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto('/work/data-portal/');
    await expect(page.getByRole('heading', { name: 'Decisions', exact: true })).toBeVisible();
    await expect(page.getByText('You found the table, but you cannot read its data.')).toBeVisible();
    await expect(page.locator('.vault .answer')).toContainText('store_analytics has 9 tables');
    await expect(page.locator('.vault td b').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Request access', exact: true })).toBeHidden();
    await page.close();
  });

  test('a small phone does not scroll sideways (CA8)', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
    await page.goto('/es/work/data-portal/');
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.close();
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

for (const address of [
  '/work/vsentinel/',
  '/work/ockhamlink/',
  '/es/work/data-portal/',
  '/pt-br/work/data-portal/',
  '/pt-br/work/tiabete/',
]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${address} has no serious accessibility violations in the ${colorScheme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(address);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
    });
  }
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
    await expect(page.locator('.day-meal').first()).toBeVisible();
    await expect(page.locator('.trace-scenarios')).toBeHidden();
    await expect(page.getByText('The service of the sensor does not answer.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'carrot' })).toBeHidden();
  });
});
