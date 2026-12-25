import { defineConfig, devices } from '@playwright/test';

// Not the port of `pnpm preview`, so an open preview never answers for the build under test.
const port = 4174;
const url = `http://127.0.0.1:${port}`;

// Runs against the production build, since prerendering is part of what we test.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // Each browser draws the stage without a graphics card. With more of them the machine cannot keep up.
  workers: process.env.CI ? 1 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Links and scrolling behave differently in Firefox, so what moves the visitor is tested there too.
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testMatch:
        /(audit|contact|demo|demo-phone|devices|field|language|palette|orbit|pages|regressions|scroll|sections|skills|spacing|work)\.spec\.ts/,
    },
  ],
  webServer: { command: `node scripts/serve.ts ${port}`, url },
});
