import type { Page } from '@playwright/test';

/**
 * Goes to a part of the page like a person does, and waits until it answers. The code of each part arrives when the
 * visitor is near, a moment before they get there.
 */
export async function visit(page: Page, selector: string) {
  const part = page.locator(selector).first();
  await part.scrollIntoViewIfNeeded();
  await part.evaluate(
    (element) =>
      new Promise<void>((resolve) => {
        const live = () => Object.keys(element).some((key) => key.startsWith('__reactProps'));
        const wait = () => (live() ? resolve() : setTimeout(wait, 20));
        wait();
      }),
  );
}
