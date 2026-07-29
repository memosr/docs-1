import { expect, test } from '@playwright/test';

test('landing page keeps local routes and loads Nava brand assets', async ({ page }) => {
  const fontResponses: Array<{ status: number; url: string }> = [];
  page.on('response', (response) => {
    if (response.url().includes('/fonts/muoto/')) {
      fontResponses.push({ status: response.status(), url: response.url() });
    }
  });

  await page.goto('/', { waitUntil: 'networkidle' });

  const main = page.getByRole('main');
  const productMark = main.locator('.docs-home__product-mark');
  await expect(productMark.locator('img')).toHaveAttribute('src', '/img/nava-logomark.svg');
  await expect(productMark).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  const internalOrigins = await main.locator('a[href^="/"]').evaluateAll((links) =>
    [...new Set(links.map((link) => new URL(link.getAttribute('href') ?? '', document.baseURI).origin))],
  );
  expect(internalOrigins).toEqual([new URL(page.url()).origin]);
  expect(await main.locator('a[href*="main--nava-docs.netlify.app"]').count()).toBe(0);

  const loadedFonts = await page.evaluate(async () => {
    const declarations = [
      '400 16px Muoto',
      '700 16px Muoto',
      '400 16px "Muoto Mono"',
      '700 16px "Muoto Mono"',
    ];
    const faces = await Promise.all(
      declarations.map(async (declaration) => ({
        declaration,
        count: (await document.fonts.load(declaration, 'Nava documentation')).length,
      })),
    );
    await document.fonts.ready;
    return {
      bodyFamily: getComputedStyle(document.body).fontFamily,
      faces,
    };
  });

  expect(loadedFonts.bodyFamily).toContain('Muoto');
  expect(loadedFonts.faces.every(({ count }) => count > 0)).toBe(true);
  expect(new Set(fontResponses.map(({ url }) => new URL(url).pathname)).size).toBe(4);
  expect(fontResponses.every(({ status }) => status === 200 || status === 304)).toBe(true);
});

test('responsive menu keeps the document navigation visible below the custom top-nav breakpoint', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1_380, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Open menu' }).click();

  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await expect(
    menu.getByRole('link', { name: 'Nava Guardian overview', exact: true }),
  ).toBeVisible();
});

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
