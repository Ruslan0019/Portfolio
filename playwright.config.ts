import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // A database backup is created before running tests (all tables in e2e/backups/).
  globalSetup: './e2e/global-setup',
  timeout: 30_000,
  // The database is shared between tests — run them serially, otherwise
  // parallel tests would conflict while clearing the table.
  workers: 1,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
});
