import { expect, test } from '@playwright/test';

test('architecture diagrams render without invalid preload hints', async ({ page }) => {
  const unexpectedConsoleMessages: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (message) => {
    const type = message.type();
    const text = message.text();
    const isViteConnectionMessage =
      type === 'debug' && /^\[vite\] (connecting\.\.\.|connected\.)$/.test(text);
    const isReactDevToolsMessage =
      type === 'info' && text.includes('Download the React DevTools');
    if (!isViteConnectionMessage && !isReactDevToolsMessage) {
      unexpectedConsoleMessages.push(`${type}: ${text}`);
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.stack ?? error.message));

  await page.goto('/introduction/architecture-overview', { waitUntil: 'networkidle' });

  const main = page.getByRole('main');
  await expect(main).toBeVisible();
  await expect(main.locator('h2#system-diagram')).toBeVisible();
  await expect(main.locator('h2#transaction-lifecycle')).toBeVisible();
  await expect(
    main.getByRole('img', {
      name: 'Nava system architecture organized into user, builder, verification, and external venue layers',
    }),
  ).toBeVisible();
  await expect(
    main.getByRole('img', {
      name: 'Seven-step Guardian transaction lifecycle from user instruction to approved venue submission',
    }),
  ).toBeVisible();

  const preloadTypes = await page.locator('link[rel="preload"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('as')),
  );
  const validPreloadTypes = new Set([
    'audio',
    'document',
    'embed',
    'fetch',
    'font',
    'image',
    'object',
    'script',
    'style',
    'track',
    'video',
    'worker',
  ]);
  expect(preloadTypes.every((type) => type !== null && validPreloadTypes.has(type))).toBe(true);
  expect(unexpectedConsoleMessages).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('policy checks explorer updates the illustrative verdict', async ({ page }) => {
  await page.goto('/guardian/policy-checks');

  const explorer = page.getByRole('region', { name: 'Explore policy checks' });
  await expect(explorer).toBeVisible();
  await expect(explorer).toHaveAttribute('data-ready', 'true');
  await expect(explorer.getByText('Illustrative approved verdict')).toBeVisible();

  await explorer.getByLabel('Network is allowed').uncheck();
  await expect(explorer.getByText('Illustrative rejected verdict')).toBeVisible();
  await expect(explorer.getByText('Network did not pass.')).toBeVisible();

  await explorer.getByLabel('Venue').selectOption('hyperliquid');
  await expect(explorer.getByLabel('Execution price is bounded')).toBeVisible();
  await expect(explorer.getByLabel('Contract and function are allowed')).toHaveCount(0);
});

test('verdict explorer makes fail-closed handling explicit', async ({ page }) => {
  await page.goto('/guardian/developers/handle-verdicts');

  const explorer = page.getByRole('region', { name: 'Explore verdict handling' });
  await expect(explorer).toHaveAttribute('data-ready', 'true');
  await explorer.getByLabel('Verdict scenario').selectOption('unavailable');
  await expect(explorer.getByText('Execution stays blocked')).toBeVisible();
  await expect(explorer.getByText(/Fail closed and reconcile/)).toBeVisible();

  await explorer.getByLabel('Verdict scenario').selectOption('approved');
  await expect(explorer.getByText('Execution may continue')).toBeVisible();
});

test('gateway explorer distinguishes the two integration paths', async ({ page }) => {
  await page.goto('/gateway/developers/payment-lifecycle');

  const explorer = page.getByRole('region', { name: 'Explore the payment flow' });
  await expect(explorer).toHaveAttribute('data-ready', 'true');
  await expect(explorer.getByText('Resource served')).toBeVisible();
  await expect(explorer.getByText('Merchant payment', { exact: true })).toBeVisible();

  await explorer.getByLabel('Integration path').selectOption('existing-facilitator');
  await expect(explorer.getByText('Continue to existing settlement')).toBeVisible();
  await expect(explorer.getByText('No settlement is performed by this wrapper.')).toBeVisible();
});
