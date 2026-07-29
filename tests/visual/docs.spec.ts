import { readFileSync } from 'node:fs';

import { expect, test, type Locator, type Page } from '@playwright/test';

const localDocsOrigin = 'http://127.0.0.1:4175';
const localDocsUrl = new URL(localDocsOrigin);
const generatedIndexHtml = readFileSync(
  new URL('../../build/public/index.html', import.meta.url),
  'utf8',
);
const generatedBaseHref = generatedIndexHtml.match(/<base\b[^>]*\bhref=["']([^"']+)["']/i)?.[1];
if (!generatedBaseHref) throw new Error('Generated build/public/index.html has no <base href>.');
const canonicalDocsUrl = new URL(generatedBaseHref);
if (!['http:', 'https:'].includes(canonicalDocsUrl.protocol))
  throw new Error(`Generated <base href> must use HTTP(S): ${generatedBaseHref}`);
const captureStabilityCss = readFileSync(
  new URL('./capture-stability.css', import.meta.url),
  'utf8',
);
const remappedAssetTypes = new Set(['font', 'image', 'media', 'script', 'stylesheet']);
const remappedDataPathPrefixes = ['/RSC/'];
type RuntimeFailures = {
  consoleErrors: string[];
  failedRequests: string[];
  localResponseErrors: string[];
  pageErrors: string[];
  unexpectedExternalRequests: string[];
};
const runtimeFailures = new WeakMap<
  Page,
  RuntimeFailures
>();

test.beforeEach(async ({ page }) => {
  const failures: RuntimeFailures = {
    consoleErrors: [],
    failedRequests: [],
    localResponseErrors: [],
    pageErrors: [],
    unexpectedExternalRequests: [],
  };
  runtimeFailures.set(page, failures);
  page.on('console', (message) => {
    if (message.type() === 'error') failures.consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => failures.pageErrors.push(error.stack ?? error.message));
  page.on('requestfailed', (request) => {
    failures.failedRequests.push(
      `${request.method()} ${request.url()}: ${request.failure()?.errorText ?? 'unknown failure'}`,
    );
  });
  page.on('response', (response) => {
    const responseUrl = new URL(response.url());
    if (
      responseUrl.origin === localDocsUrl.origin &&
      (response.status() < 200 || response.status() >= 300)
    ) {
      failures.localResponseErrors.push(`${response.status()} ${responseUrl.href}`);
    }
  });

  await page.route('**/*', async (route) => {
    const request = route.request();
    const requestedUrl = new URL(request.url());
    if (!['http:', 'https:'].includes(requestedUrl.protocol)) {
      await route.continue();
      return;
    }
    if (requestedUrl.origin === localDocsUrl.origin) {
      await route.continue();
      return;
    }
    if (requestedUrl.origin !== canonicalDocsUrl.origin) {
      failures.unexpectedExternalRequests.push(`${request.resourceType()} ${requestedUrl.href}`);
      await route.abort('blockedbyclient');
      return;
    }
    const isStaticAsset = remappedAssetTypes.has(request.resourceType());
    const isLocalDataAsset =
      request.resourceType() === 'fetch' &&
      remappedDataPathPrefixes.some((prefix) => requestedUrl.pathname.startsWith(prefix));
    if (!isStaticAsset && !isLocalDataAsset) {
      failures.unexpectedExternalRequests.push(`${request.resourceType()} ${requestedUrl.href}`);
      await route.abort('blockedbyclient');
      return;
    }

    const localUrl = new URL(`${requestedUrl.pathname}${requestedUrl.search}`, localDocsUrl);
    try {
      const response = await route.fetch({ url: localUrl.href });
      if (!response.ok()) {
        failures.unexpectedExternalRequests.push(
          `${request.resourceType()} ${requestedUrl.href} -> ${localUrl.href} (${response.status()})`,
        );
        await route.abort('failed');
        return;
      }
      await route.fulfill({ response });
    } catch (error) {
      failures.unexpectedExternalRequests.push(
        `${request.resourceType()} ${requestedUrl.href} -> ${localUrl.href}: ${String(error)}`,
      );
      await route.abort('failed');
    }
  });
});

test.afterEach(async ({ page }) => {
  throwRuntimeFailures(page);
});

function throwRuntimeFailures(page: Page) {
  const failures = runtimeFailures.get(page);
  if (!failures) return;
  const messages = [
    ...failures.consoleErrors.map((error) => `console error: ${error}`),
    ...failures.failedRequests.map((request) => `request failed: ${request}`),
    ...failures.localResponseErrors.map((response) => `local non-2xx response: ${response}`),
    ...failures.pageErrors.map((error) => `page error: ${error}`),
    ...failures.unexpectedExternalRequests.map((request) => `external request: ${request}`),
  ];
  if (messages.length > 0) throw new Error(messages.join('\n'));
}

async function expectPaintedInViewport(locator: Locator) {
  await expect
    .poll(() =>
      locator.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        if (
          box.width <= 0 ||
          box.height <= 0 ||
          box.right <= 0 ||
          box.bottom <= 0 ||
          box.left >= innerWidth ||
          box.top >= innerHeight ||
          style.display === 'none' ||
          style.visibility === 'hidden' ||
          Number(style.opacity) === 0
        )
          return false;
        const x = Math.min(innerWidth - 1, Math.max(0, box.left + box.width / 2));
        const y = Math.min(innerHeight - 1, Math.max(0, box.top + box.height / 2));
        const paintedElement = document.elementFromPoint(x, y);
        return Boolean(
          paintedElement &&
            (paintedElement === element || element.contains(paintedElement)),
        );
      }),
    )
    .toBe(true);
}

async function expectDesktopHydration(page: Page, options: { minimal?: boolean } = {}) {
  if (!options.minimal) {
    const outline = page
      .getByRole('main')
      .getByRole('navigation')
      .filter({ hasText: 'On this page' });
    await expectPaintedInViewport(outline.getByRole('link').first());
    await expect
      .poll(async () => {
        const box = await outline.boundingBox();
        return Boolean(
          box &&
            box.x > 1_000 &&
            box.y >= 0 &&
            box.y < 600 &&
            box.width > 100 &&
            box.height > 40,
        );
      })
      .toBe(true);

    await expectPaintedInViewport(page.getByRole('radiogroup', { name: 'Theme selection' }));
  }
  const search = page.getByRole('button', { name: /Search/ });
  const askAi = page.getByRole('button', { name: /Ask AI/ });
  await expectPaintedInViewport(search.getByText('Ctrl', { exact: true }));
  await expectPaintedInViewport(askAi.getByText('Ctrl', { exact: true }));
}

async function stabilizeCaptureAfterHydration(page: Page) {
  await page.addStyleTag({ content: captureStabilityCss });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

async function expectNoHorizontalOverflow(page: Page) {
  expect(
    await page.evaluate(
      () =>
        Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
}

async function expectReadableDocumentRhythm(page: Page) {
  const content = page.locator('.docs-home');
  await expect(content.locator('.docs-home__lede')).toBeVisible();

  const metrics = await content.evaluate((element) => {
    const paragraph = element.querySelector('.docs-home__lede');
    const sections = Array.from(element.querySelectorAll(':scope > section'));
    const secondSectionHeading = sections.at(1)?.querySelector(':is(h1, h2)');
    if (
      !(paragraph instanceof HTMLElement) ||
      !(sections.at(0) instanceof HTMLElement) ||
      !(secondSectionHeading instanceof HTMLElement)
    ) return null;

    const paragraphStyle = getComputedStyle(paragraph);

    return {
      headingGap:
        secondSectionHeading.getBoundingClientRect().top -
        sections[0].getBoundingClientRect().bottom,
      lineHeightRatio:
        Number.parseFloat(paragraphStyle.lineHeight) / Number.parseFloat(paragraphStyle.fontSize),
      sectionCount: sections.length,
    };
  });

  expect(metrics).not.toBeNull();
  expect(metrics?.sectionCount).toBeGreaterThanOrEqual(4);
  expect(metrics?.lineHeightRatio).toBeGreaterThanOrEqual(1.55);
  expect(metrics?.headingGap).toBeGreaterThanOrEqual(64);
}

async function expectViewportScreenshot(page: Page, name: string) {
  throwRuntimeFailures(page);
  await expect(page).toHaveScreenshot(name, { fullPage: false });
  throwRuntimeFailures(page);
}

async function openSettledPage(
  page: Page,
  path: string,
  options: { desktop?: boolean; minimal?: boolean } = {},
) {
  await page.goto(path, { waitUntil: 'networkidle' });
  await expect(page.getByRole('main')).toBeVisible();
  await page.evaluate(async () => {
    const loadedFaces = await Promise.all([
      document.fonts.load('400 16px Muoto', 'Nava documentation'),
      document.fonts.load('700 16px Muoto', 'Nava documentation'),
      document.fonts.load('400 16px "Muoto Mono"', 'Nava documentation'),
      document.fonts.load('700 16px "Muoto Mono"', 'Nava documentation'),
    ]);
    if (loadedFaces.some((faces) => faces.length === 0)) {
      throw new Error('Expected all Muoto font faces to load before visual capture.');
    }
    await document.fonts.ready;
  });
  const logo = page.getByRole('img', { name: 'Logo' });
  await expect(logo).toBeVisible();
  await expect
    .poll(() => logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
    .toBe(true);
  if (options.desktop !== false) {
    await expectDesktopHydration(page, options);
    await stabilizeCaptureAfterHydration(page);
  }
  throwRuntimeFailures(page);
}

async function expectHomeProducts(page: Page) {
  const main = page.getByRole('main');

  await expect(
    main.getByRole('heading', {
      name: 'Deterministic policy verdicts for agentic finance.',
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    main.getByRole('link', { name: 'Start with Nava Guardian', exact: true }),
  ).toBeVisible();
  await expect(main.getByRole('link', { name: 'Explore the API', exact: true })).toBeVisible();
  await expect(
    main.getByRole('heading', {
      level: 1,
      name: 'Choose your integration path.',
      exact: true,
    }),
  ).toBeVisible();
  await expect(main.getByRole('heading', { level: 3, name: /^Nava Guardian/ })).toBeVisible();
  await expect(main.getByRole('heading', { level: 3, name: /^Nava Gateway/ })).toBeVisible();
  await expect(main.getByRole('heading', { level: 3, name: /^NavaClaw/ })).toBeVisible();
  await expect(main.getByRole('heading', { level: 3, name: /^Nava Service/ })).toHaveCount(0);
  await expect(main.getByText('Developer Preview', { exact: true }).first()).toBeVisible();
  await expect(main.getByText('The builder owns execution', { exact: true })).toHaveCount(0);
}

test('home desktop light presents the current preview products', async ({ page }) => {
  await openSettledPage(page, '/', { minimal: true });
  await expectHomeProducts(page);
  await expectReadableDocumentRhythm(page);

  await expectViewportScreenshot(page, 'home-light-desktop.png');
});

test('home desktop dark preserves the current product taxonomy', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await openSettledPage(page, '/', { minimal: true });
  await expectHomeProducts(page);
  expect(await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(true);

  await expectViewportScreenshot(page, 'home-dark-desktop.png');
});

test('home uses the Wednesday dragon motion as the hero backdrop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openSettledPage(page, '/', { minimal: true });

  const hero = page.getByRole('main').locator('.docs-home__hero');
  const motion = hero.locator(':scope > video[data-brand-motion="dragon-tail"]');
  await expect(motion).toHaveCount(1);
  await expect(motion).toHaveAttribute('poster', '/brand/dragon-tail-3-poster.webp');
  await expect(motion).toHaveAttribute('src', /\/brand\/dragon-tail-3\.mp4$/);
  await expect(hero.locator('.docs-home__visual video')).toHaveCount(0);

  const coverage = await hero.evaluate((element) => {
    const heroRect = element.getBoundingClientRect();
    const video = element.querySelector(':scope > video[data-brand-motion="dragon-tail"]');
    const videoRect = video?.getBoundingClientRect();
    return videoRect
      ? {
          height: videoRect.height / heroRect.height,
          width: videoRect.width / heroRect.width,
        }
      : null;
  });

  expect(coverage).not.toBeNull();
  expect(coverage?.height).toBeGreaterThanOrEqual(0.99);
  expect(coverage?.width).toBeGreaterThanOrEqual(0.99);
});

test('home vertically centers the policy verdict in the motion-backed hero', async ({ page }) => {
  await openSettledPage(page, '/', { minimal: true });

  const visual = page.getByRole('main').locator('.docs-home__visual');
  const verdict = visual.locator('.docs-home__verdict-card');
  const centerOffset = await visual.evaluate((element) => {
    const visualRect = element.getBoundingClientRect();
    const verdictRect = element.querySelector('.docs-home__verdict-card')?.getBoundingClientRect();
    if (!verdictRect) return null;

    return Math.abs(
      visualRect.top + visualRect.height / 2 - (verdictRect.top + verdictRect.height / 2),
    );
  });

  expect(centerOffset).not.toBeNull();
  expect(centerOffset).toBeLessThanOrEqual(1);
});

test('home policy verdict uses the Nava success icon for passed checks', async ({ page }) => {
  await openSettledPage(page, '/', { minimal: true });

  const checks = page.getByRole('main').locator('.docs-home__check-list');
  await expect(checks.locator('img[src="/img/nava-success.svg"]')).toHaveCount(3);
  await expect(checks.locator('i')).toHaveCount(0);
});

test('home mobile exposes usable navigation without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSettledPage(page, '/', { desktop: false });

  await expectNoHorizontalOverflow(page);
  const navigationToggle = page.getByRole('button', { name: 'Open menu' });
  await expect(navigationToggle).toBeVisible();
  await navigationToggle.click();
  const navigationDrawer = page.getByRole('dialog', { name: 'Menu' });
  await expect(navigationDrawer).toBeVisible();
  const closeNavigation = page.getByRole('button', { name: 'Close menu' });
  await expect(closeNavigation).toBeVisible();
  await page.getByRole('button', { name: 'Start here', exact: true }).click();
  const sectionMenu = page.getByRole('menu', { name: 'Start here' });
  await expect(sectionMenu.getByRole('menuitemradio', { name: 'Nava Guardian' })).toBeVisible();
  await expect(sectionMenu.getByRole('menuitemradio', { name: 'Nava Gateway' })).toBeVisible();
  await expect(sectionMenu.getByRole('menuitemradio', { name: 'NavaClaw' })).toBeVisible();
  await expect(sectionMenu.getByRole('menuitemradio', { name: 'API' })).toBeVisible();
  await expect(sectionMenu.getByRole('menuitemradio', { name: 'Legacy & historical material' })).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
  await closeNavigation.click();
  await expect(navigationDrawer).toBeHidden();
  await expect(navigationToggle).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('heading', {
      level: 1,
      name: 'Choose your integration path.',
      exact: true,
    }),
  ).toBeVisible();
  await stabilizeCaptureAfterHydration(page);
  await expectNoHorizontalOverflow(page);

  await expectViewportScreenshot(page, 'home-mobile.png');
});

test('diagram demo compares the current and branded boundary diagrams', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSettledPage(page, '/diagram-demo', { minimal: true });

  const main = page.getByRole('main');
  await expect(
    main.getByRole('heading', {
      level: 1,
      name: 'Diagram system comparison',
      exact: true,
    }),
  ).toBeVisible();
  await expect(main.getByRole('region', { name: 'Current Mermaid diagram' })).toBeVisible();
  await expect(main.getByRole('region', { name: 'Branded Nava diagram' })).toBeVisible();
  await expect(main.getByText('Your integration', { exact: true }).first()).toBeVisible();
  await expect(main.getByText('Nava Guardian', { exact: true }).first()).toBeVisible();
  await expect(main.getByText('Approved', { exact: true }).first()).toBeVisible();
  await expect(main.getByText('Pause action', { exact: true }).first()).toBeVisible();

  const brandedBoundary = main.getByRole('region', { name: 'Branded Nava diagram' });
  await brandedBoundary.getByRole('button', { name: 'Expand diagram' }).click();
  const dialog = page.getByRole('dialog', { name: 'Expanded branded diagram' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close expanded diagram' }).click();
  await expect(dialog).toBeHidden();
  await expectNoHorizontalOverflow(page);

  throwRuntimeFailures(page);
  await expect(main.locator('.diagram-comparison')).toHaveScreenshot('diagram-comparison.png');
  throwRuntimeFailures(page);
});

test('diagram demo includes every remaining docs diagram', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSettledPage(page, '/diagram-demo', { minimal: true });

  const main = page.getByRole('main');
  const comparisons = [
    {
      slug: 'system-architecture',
      title: 'System architecture',
      current: 'Current system architecture',
      branded: 'Branded system architecture',
      expanded: 'Expanded system architecture diagram',
      marker: 'Policy and evidence',
    },
    {
      slug: 'transaction-lifecycle',
      title: 'Transaction lifecycle',
      current: 'Current transaction lifecycle',
      branded: 'Branded transaction lifecycle',
      expanded: 'Expanded transaction lifecycle diagram',
      marker: 'Sign and submit',
    },
    {
      slug: 'verdict-lifecycle',
      title: 'Compact verdict lifecycle',
      current: 'Current verdict lifecycle',
      branded: 'Branded verdict lifecycle',
      expanded: 'Expanded verdict lifecycle diagram',
      marker: 'Terminal verdict',
    },
    {
      slug: 'payment-lifecycle',
      title: 'Gateway payment lifecycle',
      current: 'Current payment lifecycle',
      branded: 'Branded payment lifecycle',
      expanded: 'Expanded payment lifecycle diagram',
      marker: 'Merchant settlement',
    },
  ];

  for (const comparison of comparisons) {
    await expect(
      main.getByRole('heading', { level: 2, name: comparison.title, exact: true }),
    ).toBeVisible();
    await expect(main.getByRole('region', { name: comparison.current })).toBeVisible();
    const proposal = main.getByRole('region', { name: comparison.branded });
    await expect(proposal).toBeVisible();
    await expect(proposal.getByText(comparison.marker, { exact: true }).first()).toBeVisible();
    const expandButton = proposal.getByRole('button', { name: 'Expand diagram' });
    await expect(expandButton).toBeVisible();
    await expandButton.click();
    const dialog = page.getByRole('dialog', { name: comparison.expanded });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Close expanded diagram' }).click();
    await expect(dialog).toBeHidden();
    await expect(proposal.locator('..')).toHaveScreenshot(`diagram-${comparison.slug}.png`);
  }

  await expectNoHorizontalOverflow(page);
  throwRuntimeFailures(page);
});

test('diagram demo keeps the comparison legible in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openSettledPage(page, '/diagram-demo', { minimal: true });

  const main = page.getByRole('main');
  expect(await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(true);
  await expect(main.getByRole('region', { name: 'Current Mermaid diagram' })).toBeVisible();
  const brandedBoundary = main.getByRole('region', { name: 'Branded Nava diagram' });
  await expect(brandedBoundary).toBeVisible();
  await expect(main.getByRole('region', { name: /^Branded / })).toHaveCount(5);
  await expectNoHorizontalOverflow(page);

  throwRuntimeFailures(page);
  await expect(brandedBoundary).toHaveScreenshot('diagram-comparison-dark.png');
  throwRuntimeFailures(page);
});

test('branded diagram stacks without overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSettledPage(page, '/diagram-demo', { desktop: false });

  const proposal = page.getByRole('region', { name: 'Branded Nava diagram' });
  await expect(proposal).toBeVisible();
  await expect(proposal.getByText('Your integration', { exact: true }).first()).toBeVisible();
  await expect(proposal.getByText('Nava Guardian', { exact: true }).first()).toBeVisible();
  await expect(proposal.getByText('Pause action', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('region', { name: /^Branded / })).toHaveCount(5);
  await expect(
    page
      .getByRole('region', { name: 'Branded payment lifecycle' })
      .getByText('Merchant settlement', { exact: true })
      .first(),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  throwRuntimeFailures(page);
  await expect(proposal).toHaveScreenshot('diagram-comparison-mobile.png');
  throwRuntimeFailures(page);
});

test('production docs render every approved branded diagram', async ({ page }) => {
  const productionPages = [
    {
      path: '/introduction/architecture-overview',
      diagrams: [
        'Nava system architecture organized into user, builder, verification, and external venue layers',
        'Seven-step Guardian transaction lifecycle from user instruction to approved venue submission',
      ],
    },
    {
      path: '/guardian/overview',
      diagrams: [
        'Guardian verdict lifecycle from submitted action through deterministic evaluation to approved or rejected outcomes',
      ],
    },
    {
      path: '/guardian/developers/overview',
      diagrams: [
        'Five-step Guardian policy verdict flow split between the integrating builder and Nava Guardian',
      ],
    },
    {
      path: '/gateway/developers/payment-lifecycle',
      diagrams: [
        'Gateway payment lifecycle grouped into quote, verification, and settlement phases',
      ],
    },
  ];

  for (const productionPage of productionPages) {
    await openSettledPage(page, productionPage.path);
    const main = page.getByRole('main');
    await expect(main.locator('.mermaid')).toHaveCount(0);
    await expect(main.getByText('New proposal', { exact: true })).toHaveCount(0);
    for (const diagram of productionPage.diagrams) {
      await expect(main.getByRole('img', { name: diagram, exact: true })).toBeVisible();
    }
    await expectNoHorizontalOverflow(page);
    throwRuntimeFailures(page);
  }
});

test('Nava Guardian developer page keeps verdict and builder execution boundaries explicit', async ({ page }) => {
  await openSettledPage(page, '/guardian/developers/overview');
  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: /Nava Guardian developer overview/ })).toBeVisible();
  await expect(
    main.getByText(/The preview version of Nava Guardian is verdict-only and advisory/),
  ).toBeVisible();
  await expect(main.locator(':scope > article')).toContainText(
    /Execution safety.*handoff from verdict to execution/,
  );
  await expect(main.getByRole('heading', { name: /Submit only after approval/ })).toBeVisible();
  await expect(main.getByText(/Submit the action to its venue only after an/)).toBeVisible();
  await expect(main.getByText(/does not provide an export named/)).toHaveCount(0);
  await expect(main.getByText('Construct the exact action', { exact: true }).first()).toBeVisible();

  await expectViewportScreenshot(page, 'guardian-developer.png');
});

test('Nava Gateway developer page stays a developer-only preview', async ({ page }) => {
  await openSettledPage(page, '/gateway/developers/overview');
  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: /Nava Gateway developer overview/ })).toBeVisible();
  await expect(main.getByText('Developer Preview', { exact: true }).first()).toBeVisible();
  await expect(main.getByText(/These interfaces are not a production commitment/)).toBeVisible();
  await expect(main.getByText(/Gateway Agent Operator/i)).toHaveCount(0);
  const gatewayOperatorTargets = await page.getByRole('link').evaluateAll((links) =>
    links.flatMap((link) => {
      const href = link.getAttribute('href');
      if (!href) return [];
      const pathname = new URL(href, document.baseURI).pathname;
      return /^\/gateway\/operators(?:\/|$)/.test(pathname) ? [pathname] : [];
    }),
  );
  expect(gatewayOperatorTargets).toEqual([]);

  await expectViewportScreenshot(page, 'gateway-developer.png');
});

test('execution safety has a dedicated Nava Guardian page', async ({ page }) => {
  await openSettledPage(page, '/guardian/execution-ownership');
  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Execution safety', exact: true })).toBeVisible();
  await expect(main.getByRole('heading', { name: /^Current preview boundary/ })).toBeVisible();
  await expect(
    main.getByText(/The preview version of Nava Guardian is verdict-only and advisory/),
  ).toBeVisible();
  await expect(main.locator('article')).toContainText(
    /support execution gating according to their requirements, such as MCP, Onchain Escrow, or TEE-based integrations/,
  );
  await expect(main.getByRole('columnheader', { name: 'Nava Guardian' })).toBeVisible();
  await expect(main.getByRole('columnheader', { name: 'Integrating builder' })).toBeVisible();

  await expectViewportScreenshot(page, 'execution-ownership.png');
});
