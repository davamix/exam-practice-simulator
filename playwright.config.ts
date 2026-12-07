import { defineConfig } from '@playwright/test';

// App tests open the built file from disk in the installed Edge, as the user does. They never use Vite's server.
export default defineConfig({
  testDir: 'tests/app',
  outputDir: 'test-results/app',
  forbidOnly: !!process.env['CI'],
  fullyParallel: true,
  reporter: 'list',
  use: {
    channel: 'msedge',
    trace: 'retain-on-failure',
  },
});
