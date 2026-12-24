import type { Page } from '@playwright/test';

/**
 * Goes to a part of the page like a person does, and waits until it answers. The code of each part arrives when the
 * visitor is near, a moment before they get there.
 */
export async function visit(page: Page, selector: string) {
  // Found and scrolled to in one step, and asked by selector each time: the element of the prerendered page is
  // replaced when the code of its part arrives.
  await page.waitForFunction((query) => {
    const element = document.querySelector(query);
    element?.scrollIntoView({ block: 'nearest' });
    return Object.keys(element ?? {}).some((key) => key.startsWith('__reactProps'));
  }, selector);
}
