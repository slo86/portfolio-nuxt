import { defineConfig, devices } from '@playwright/test';

const existingServer = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: existingServer ?? 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: existingServer
    ? undefined
    : {
        command: 'npm run build && npm run start',
        env: {
          NITRO_PORT: '3100',
          NITRO_HOST: '127.0.0.1',
          NODE_ENV: 'production',
        },
        url: 'http://127.0.0.1:3100',
        reuseExistingServer: false,
        timeout: 180_000,
      },
});
