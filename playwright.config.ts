import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // Перед запуском тестов создаётся бэкап БД (все таблицы в e2e/backups/).
  globalSetup: './e2e/global-setup',
  timeout: 30_000,
  // База данных общая для всех тестов — запускаем их серийно,
  // иначе параллельные тесты будут конфликтовать при очистке таблицы.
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
