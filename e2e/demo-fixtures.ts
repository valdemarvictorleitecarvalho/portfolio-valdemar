import type { Page } from '@playwright/test';

export const demos = [
  { slug: 'vsentinel', title: 'VSentinel', presses: 9 },
  { slug: 'ockhamlink', title: 'OckhamLink', presses: 7 },
  { slug: 'data-portal', title: 'Data Portal', presses: 6 },
  { slug: 'tiabete', title: 'TiaBete', presses: 7 },
];

/** Brings the whole stage into view and waits until it can be used. */
export async function inView(page: Page) {
  await page.locator('.work-frame').evaluate((frame) => frame.scrollIntoView({ block: 'center' }));
  await page.locator('.demo-take').waitFor({ state: 'attached', timeout: 15_000 });
}

export const spot = (page: Page) => page.locator('.demo-spot:not([aria-disabled="true"])');
