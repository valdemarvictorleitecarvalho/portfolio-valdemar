import { expect, type Page, test } from '@playwright/test';
import { visit } from './live';

const place = (page: Page, name: RegExp) => page.locator('#field').getByRole('article', { name });
const middle = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => element.scrollIntoView({ block: 'center' }));

test('nothing of the section is asked for before the visitor is near', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await page.goto('/');
  await page.locator('section.stage[data-ready]').waitFor();
  const ofTheSection = () => asked.filter((address) => /\/(campus|talk|prints)[.-]/.test(address));

  expect(ofTheSection()).toEqual([]);
  await middle(page, '#field .stop-large');
  await expect.poll(() => ofTheSection().some((address) => address.includes('prints'))).toBe(true);
});

test('characters become the photo in the middle of the screen', async ({ page }) => {
  await page.goto('/');
  const cover = page.locator('#field .stop-large .drafted-cover').first();
  const cut = () => cover.evaluate((element) => getComputedStyle(element).clipPath);

  await visit(page, '#field .stop');
  await page
    .locator('#field .stop-large')
    .first()
    .evaluate((element) => scrollBy(0, element.getBoundingClientRect().top - innerHeight));
  await expect(cover.locator('canvas')).toBeAttached();
  await expect.poll(cut).toBe('inset(0px 0px 0px 0%)');
  await page
    .locator('#field .stop-large')
    .first()
    .evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await expect.poll(cut).toBe('inset(0px 0px 0px 100%)');
});

for (const way of ['pointer', 'keyboard'] as const) {
  test(`a small photo takes the large place by ${way}, and nothing moves`, async ({ page }) => {
    await page.goto('/pt-br/');
    const joaoPessoa = place(page, /João Pessoa/);
    const kitchen = joaoPessoa.getByRole('button', { name: /cozinha/ });
    await visit(page, '#field .stop');
    await kitchen.evaluate((element) => element.scrollIntoView({ block: 'end' }));
    await expect(joaoPessoa.locator('.stop-large canvas').first()).toBeAttached();
    const where = () =>
      page.evaluate(() => [
        document.documentElement.scrollHeight,
        ...[...document.querySelectorAll('#field .stop-choice')].map((e) =>
          Math.round(e.getBoundingClientRect().top + scrollY),
        ),
      ]);
    const before = await where();

    if (way === 'pointer') await kitchen.click();
    else {
      await kitchen.focus();
      await page.keyboard.press('Enter');
    }

    await expect(joaoPessoa.getByRole('img', { name: /cozinha/ })).toBeVisible();
    await expect(joaoPessoa.getByText('A conversa continuou na cozinha.')).toBeVisible();
    await expect(joaoPessoa.locator('.stop-me')).toHaveText('Eu');
    const back = joaoPessoa.getByRole('button', { name: /microfone/ });
    await expect(back).toBeVisible();
    if (way === 'keyboard') await expect(back).toBeFocused();
    await expect
      .poll(() => joaoPessoa.locator('.rewrite-cover').evaluate((e) => getComputedStyle(e).clipPath))
      .toBe('inset(0px 0px 0px 100%)');
    expect(await where()).toEqual(before);
  });
}

/** Goes to a place of the scene, in screens from its start. */
const goTo = (page: Page, screens: number) =>
  page.locator('.field-track').evaluate((track, down) => {
    scrollTo(0, track.getBoundingClientRect().top + scrollY + down * innerHeight);
  }, screens);

for (const width of [320, 768, 1440]) {
  test(`the whole name of the section is there at the start, ${width} pixels wide (CA1)`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width, height: 720 } });
    for (const address of ['/', '/pt-br/', '/es/']) {
      await page.goto(address);
      await visit(page, '#field');
      await goTo(page, 0);
      const box = await page.locator('#field-title').boundingBox();
      expect([address, (box?.x ?? -1) >= 0, (box?.x ?? 0) + (box?.width ?? 9999) <= width]).toEqual([
        address,
        true,
        true,
      ]);
      await expect(page.locator('#field-title')).toBeInViewport({ ratio: 1 });
    }
    await page.close();
  });
}

test('the same place of the scroll shows the same picture, down and up (CA3)', async ({ page }) => {
  await page.goto('/pt-br/');
  await visit(page, '#field');
  const picture = () =>
    page
      .locator('.field-map')
      .evaluate((map) =>
        [
          '.field-land',
          '.field-lens',
          '.field-near',
          '.field-far',
          '.field-end',
          '.field-near-km',
          '.field-far-km',
        ]
          .map((name) => map.querySelector<HTMLElement>(name))
          .map((part) => `${part?.style.clipPath} ${part?.style.transform} ${part?.textContent}`),
      );
  // One in each part of the scene. Between them it rests while the photos go by.
  const places = [0.6, 1.2, 1.7, 2.4, 3.4];
  const seen: string[][] = [];
  for (const place of places) {
    await goTo(page, place);
    await page.waitForTimeout(100);
    seen.push(await picture());
  }
  expect(new Set(seen.map(String)).size).toBe(places.length);
  expect(seen.at(-1)?.at(-1)).toContain('2.147 km');
  for (const [i, place] of [...places.entries()].reverse()) {
    await goTo(page, place);
    await expect.poll(picture).toEqual(seen[i]);
  }
});

test('no name inside the lens touches another on the smallest phone', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  await page.goto('/pt-br/');
  await visit(page, '#field');
  await goTo(page, 1.45);
  await expect(page.locator('.field-near-km')).toHaveText('115 km');
  const touching = await page.locator('.field-lens').evaluate((lens) => {
    const boxes = [...lens.querySelectorAll('.field-home, .field-km')].map((label) =>
      label.getBoundingClientRect(),
    );
    return boxes.some((a, i) =>
      boxes
        .slice(i + 1)
        .some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
    );
  });
  expect(touching).toBe(false);
  await page.close();
});

test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('the photos are simply there', async ({ page }) => {
    await page.goto('/');
    await middle(page, '#field .stop[data-stop="sao-paulo"] .stop-large');
    const photo = place(page, /São Paulo/)
      .getByRole('img')
      .first();
    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await place(page, /João Pessoa/)
      .getByRole('button', { name: /office kitchen/ })
      .click();

    await expect(place(page, /João Pessoa/).getByRole('img', { name: /office kitchen/ })).toBeVisible();
    await expect(page.locator('.field-stops canvas')).toHaveCount(0);
    // The country is finished: both trips are drawn, and the lens is open.
    await expect(page.locator('.field-near-km')).toHaveText('115 km');
    await expect(page.locator('.field-far-km')).toHaveText('2,147 km');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the photos and the links are there', async ({ page }) => {
    await page.goto('/pt-br/');
    await expect(
      place(page, /São Paulo/)
        .getByRole('img')
        .first(),
    ).toBeVisible();
    await expect(place(page, /São Paulo/).getByRole('link', { name: 'Ver a lista oficial' })).toBeVisible();
    await expect(page.locator('#field .drafted-cover').first()).toHaveCSS('clip-path', /100%\)$/);
    await expect(page.locator('#field-title')).toBeVisible();
    await expect(page.locator('.field-map')).toBeHidden();
  });
});
