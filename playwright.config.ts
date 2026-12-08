import { defineConfig } from '@playwright/test';

const speedTests = '**/speed.spec.ts';

// App tests open the built file from disk in the installed Edge, as the user does. They never use Vite's server.
export default defineConfig({
  testDir: 'tests/app',
  outputDir: 'test-results/app',
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: {
    channel: 'msedge',
  },
  projects: [
    {
      name: 'app',
      testIgnore: speedTests,
      fullyParallel: true,
      use: { trace: 'retain-on-failure' },
    },
    {
      // After all the others, and one at a time: other browsers would take the time that is measured (P4-D2). So would
      // a trace, which copies the page at each action.
      name: 'speed',
      testMatch: speedTests,
      dependencies: ['app'],
      workers: 1,
    },
  ],
});
