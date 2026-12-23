import { expect, type Page, test } from '@playwright/test';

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

  await page.locator('#field-title').evaluate((element) => element.scrollIntoView({ block: 'end' }));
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

test('no label of the line touches another on the smallest phone', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  for (const address of ['/', '/pt-br/', '/es/']) {
    await page.goto(address);
    const touching = await page.locator('.route').evaluate((route) => {
      const boxes = [...route.querySelectorAll('.route-city, .route-far')].map((label) => ({
        name: label.textContent,
        box: label.getBoundingClientRect(),
      }));
      return boxes.flatMap(({ name, box: a }, i) =>
        boxes
          .slice(i + 1)
          .filter(
            ({ box: b }) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
          )
          .map((other) => `${name} and ${other.name}`),
      );
    });
    expect([address, touching]).toEqual([address, []]);
  }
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
    await expect(page.locator('#field canvas')).toHaveCount(0);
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
  });
});
