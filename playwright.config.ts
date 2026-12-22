import { defineConfig, devices } from '@playwright/test';

const url = 'http://127.0.0.1:4173';

// Runs against the production build, since prerendering is part of what we test.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: { command: 'pnpm preview', url, reuseExistingServer: !process.env.CI },
});
