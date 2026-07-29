import { defineConfig } from '@playwright/test';

const devTestPort = 4176;
const devTestOrigin = `http://127.0.0.1:${devTestPort}`;

export default defineConfig({
  testDir: './tests/dev',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: devTestOrigin,
    browserName: 'chromium',
    viewport: { width: 1_440, height: 900 },
    colorScheme: 'light',
  },
  webServer: {
    command: `pnpm dev --host 127.0.0.1 --port ${devTestPort}`,
    url: devTestOrigin,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
