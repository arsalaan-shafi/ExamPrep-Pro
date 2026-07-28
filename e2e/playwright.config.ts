import { defineConfig, devices } from '@playwright/test';

/**
 * ExamPrep Pro — Playwright E2E Test Configuration
 * Tests cover the complete candidate and admin browser flows.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 60000,         // 60 seconds per test
  retries: 1,             // Retry once on CI to handle flaky network conditions
  workers: 2,             // Parallel workers
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:5173',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    headless: true,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
  // Start the dev server before running tests (optional — comment out if server is pre-running)
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:5173',
  //   reuseExistingServer: !process.env.CI,
  // },
});
