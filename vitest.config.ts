import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts because the React Router plugin only makes sense for the app build.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'jsdom',
    pool: 'threads',
    // Some tests load a whole demonstration. On a busy machine, as the one of the CI, that takes a while.
    testTimeout: 20_000,
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
  },
});
