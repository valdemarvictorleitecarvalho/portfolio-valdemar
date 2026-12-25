import { expect, test } from '@playwright/test';

// The server of the tests sends the headers of `vercel.json`, so what the policy refuses fails here and not there.

for (const address of [
  '/',
  '/work/vsentinel/',
  '/work/ockhamlink/',
  '/work/data-portal/',
  '/work/tiabete/',
  '/about-this-site/',
]) {
  test(`${address} asks for nothing that its own policy refuses`, async ({ page }) => {
    await page.addInitScript(() => {
      const refused: string[] = [];
      Object.assign(window, { refused });
      addEventListener('securitypolicyviolation', (event) =>
        refused.push(`${event.violatedDirective} ${event.blockedURI}`),
      );
    });
    const response = await page.goto(address);
    expect(response?.headers()['content-security-policy']).toContain("default-src 'self'");
    // Down to the end, so what arrives only when it is near is asked for too.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
    });
    await page.waitForLoadState('networkidle');

    expect(await page.evaluate(() => (window as unknown as { refused: string[] }).refused)).toEqual([]);
  });
}
