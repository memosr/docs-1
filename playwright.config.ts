import { defineConfig } from '@playwright/test';

const visualTestPort = 4175;
const visualTestOrigin = `http://127.0.0.1:${visualTestPort}`;

if (process.platform !== 'win32') {
  throw new Error(
    'Visual regression baselines require the pinned Windows environment used by docs-quality CI.',
  );
}

export default defineConfig({
  testDir: './tests/visual',
  snapshotPathTemplate: '{testDir}/{testFilePath}-snapshots/{arg}{ext}',
  fullyParallel: false,
  workers: 1,
  retries: 1,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
    toHaveScreenshot: {
      // Vocs regresses hydrated controls when Playwright mutates animations during capture.
      // tests/visual/capture-stability.css disables motion after hydration instead.
      animations: 'allow',
      caret: 'initial',
      maxDiffPixelRatio: 0.001,
      threshold: 0.2,
    },
  },
  use: {
    baseURL: visualTestOrigin,
    browserName: 'chromium',
    viewport: { width: 1_440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    contextOptions: { reducedMotion: 'reduce' },
    locale: 'en-GB',
    timezoneId: 'Europe/London',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm serve:visual',
    url: visualTestOrigin,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
