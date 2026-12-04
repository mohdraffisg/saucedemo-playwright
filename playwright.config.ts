/**
 * playwright.config.ts
 * Central settings for how Playwright runs the tests.
 */
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Folder that contains the test files
  testDir: './tests',

  // Spec files run in parallel; tests inside one file run one by one
  fullyParallel: true,

  // Run up to 4 spec files at the same time
  workers: 4,

  // Retry a failed test once (report marks it "flaky" if it passes on retry)
  retries: 1,


  // Max time for one whole test
  timeout: 60_000,

  // Show progress in the terminal and build an HTML report
  // (report opens automatically after the run)
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'always' }],
  ],

  use: {
    // Site under test, so tests can use page.goto('/')
    baseURL: 'https://www.saucedemo.com',

    // getByTestId() looks for the data-test attribute used by SauceDemo
    testIdAttribute: 'data-test',
    headless: false,
    // Keep screenshot, video and trace only when a test fails
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // Run every test on these three browsers
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],


});