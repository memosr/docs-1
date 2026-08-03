import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import { normalizeMdxWrapperImportSource } from '../src/recma-normalize-windows-imports.ts';

const root = new URL('../', import.meta.url);

const requiredRoutes = [
  ['/', 'src/pages/index.mdx'],
  ['/changelog', 'src/pages/changelog.mdx'],
  ['/diagram-demo', 'src/pages/diagram-demo.mdx'],
  ['/introduction/architecture-overview', 'src/pages/introduction/architecture-overview.mdx'],
  ['/introduction/guardian', 'src/pages/introduction/guardian.mdx'],
  ['/introduction/key-terms', 'src/pages/introduction/key-terms.mdx'],
  ['/guides/nava-claw', 'src/pages/guides/nava-claw.mdx'],
  ['/guardian/overview', 'src/pages/guardian/overview.mdx'],
  ['/guardian/policy-checks', 'src/pages/guardian/policy-checks.mdx'],
  ['/guardian/execution-ownership', 'src/pages/guardian/execution-ownership.mdx'],
  ['/intent-guardian/overview', 'src/pages/intent-guardian/overview.mdx'],
  ['/operators', 'src/pages/operators/index.mdx'],
  ['/operators/register-and-connect', 'src/pages/operators/register-and-connect.mdx'],
  ['/operators/configure-and-review', 'src/pages/operators/configure-and-review.mdx'],
  ['/operators/monitor-activity', 'src/pages/operators/monitor-activity.mdx'],
  ['/operators/investigate-verdicts', 'src/pages/operators/investigate-verdicts.mdx'],
  ['/operators/change-policy', 'src/pages/operators/change-policy.mdx'],
  ['/operators/troubleshooting', 'src/pages/operators/troubleshooting.mdx'],
  ['/guardian/developers/overview', 'src/pages/guardian/developers/overview.mdx'],
  ['/guardian/developers/submit-an-action', 'src/pages/guardian/developers/submit-an-action.mdx'],
  ['/guardian/developers/handle-verdicts', 'src/pages/guardian/developers/handle-verdicts.mdx'],
  ['/guardian/developers/policy-model', 'src/pages/guardian/developers/policy-model.mdx'],
  ['/guardian/extending-the-guardian', 'src/pages/guardian/extending-the-guardian.mdx'],
  ['/gateway/overview', 'src/pages/gateway/overview.mdx'],
  ['/gateway/developers/overview', 'src/pages/gateway/developers/overview.mdx'],
  ['/gateway/developers/protect-a-resource-server', 'src/pages/gateway/developers/protect-a-resource-server.mdx'],
  ['/gateway/developers/integrate-a-facilitator', 'src/pages/gateway/developers/integrate-a-facilitator.mdx'],
  ['/gateway/developers/payment-lifecycle', 'src/pages/gateway/developers/payment-lifecycle.mdx'],
  ['/gateway/developers/security-and-limitations', 'src/pages/gateway/developers/security-and-limitations.mdx'],
  ['/api-reference/guardian', 'src/pages/api-reference/guardian.mdx'],
  ['/api-reference/gateway', 'src/pages/api-reference/gateway.mdx'],
];

const removedPublicPages = [
  'src/pages/introduction/what-is-nava.mdx',
  'src/pages/introduction/execution-escrow.mdx',
  'src/pages/introduction/navachain.mdx',
  'src/pages/guides/quickstart.mdx',
  'src/pages/guides/authentication.mdx',
  'src/pages/guides/sdk-integration.mdx',
  'src/pages/guides/mcp-server/local-stdio.mdx',
  'src/pages/guides/mcp-server/remote-oauth.mdx',
  'src/pages/guides/skill-integration/non-interactive.mdx',
  'src/pages/guides/skill-integration/interactive.mdx',
  'src/pages/network/navachain.mdx',
  'src/pages/network/contracts.mdx',
  'src/pages/network/public-endpoints.mdx',
  'src/pages/api-reference/overview.mdx',
  'src/pages/api-reference/authentication.mdx',
  'src/pages/api-reference/transactions.mdx',
  'src/pages/api-reference/account-management.mdx',
  'src/pages/api-reference/environment-variables.mdx',
  'src/pages/legacy/overview.mdx',
];

function flattenNavigation(items) {
  return items.flatMap((item) => [
    ...(item.link ? [item] : []),
    ...(item.items ? flattenNavigation(item.items) : []),
  ]);
}

function findGroup(items, text) {
  return items.find((item) => item.text === text && Array.isArray(item.items));
}

async function loadNavigation() {
  try {
    return await import('../src/navigation.ts');
  } catch (error) {
    assert.fail(`expected src/navigation.ts to load: ${error}`);
  }
}

async function loadStylePreloadNormalizer() {
  try {
    return await import('../src/middleware/normalize-style-preloads.ts');
  } catch (error) {
    assert.fail(`expected the style preload normalizer to load: ${error}`);
  }
}

async function discoverPageRoutes() {
  const entries = await readdir(new URL('src/pages/', root), { recursive: true });

  return entries
    .map((entry) => entry.replaceAll('\\', '/'))
    .filter((entry) => /\.mdx?$/.test(entry))
    .map((entry) => {
      const withoutExtension = entry.replace(/\.mdx?$/, '');
      return withoutExtension === 'index' ? '/' : `/${withoutExtension.replace(/\/index$/, '')}`;
    });
}

async function createPagesFixture(pages) {
  const fixtureRoot = await mkdtemp(join(tmpdir(), 'nava-navigation-'));
  const pagesPath = join(fixtureRoot, 'pages');

  for (const [relativePath, heading] of Object.entries(pages)) {
    const pagePath = join(pagesPath, relativePath);
    await mkdir(dirname(pagePath), { recursive: true });
    await writeFile(pagePath, `# ${heading}\n`, 'utf8');
  }

  return {
    pagesDir: pathToFileURL(`${pagesPath}${sep}`),
    remove: () => rm(fixtureRoot, { recursive: true, force: true }),
  };
}

async function exists(path) {
  try {
    await access(new URL(path, root));
    return true;
  } catch {
    return false;
  }
}

async function isDirectory(path) {
  try {
    return (await stat(new URL(path, root))).isDirectory();
  } catch {
    return false;
  }
}

test('uses the documented Vocs project contract', async () => {
  const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
  const readme = await readFile(new URL('README.md', root), 'utf8');
  const viteConfig = await readFile(new URL('vite.config.ts', root), 'utf8');

  assert.equal(pkg.type, 'module');
  assert.equal(pkg.engines.node, '^22.15.0 || ^24.0.0 || ^26.0.0');
  assert.equal(pkg.scripts.dev, 'vite');
  assert.equal(
    pkg.scripts.build,
    'vocs build && pnpm prepare:server-runtime && pnpm prepare:deploy-html && pnpm check:deploy-output',
  );
  assert.equal(pkg.scripts.preview, 'node build/preview.js');
  assert.ok(pkg.dependencies.vocs);
  assert.ok(pkg.dependencies.waku);
  assert.ok(pkg.dependencies.vite);
  assert.ok(pkg.dependencies.mermaid);
  assert.ok(pkg.devDependencies['@vitejs/plugin-react']);
  assert.match(viteConfig, /from 'vocs\/vite'/);
  assert.match(viteConfig, /include:\s*\['mermaid'\]/);
  assert.equal(Object.keys(pkg.dependencies).some((name) => name.startsWith('@docusaurus/')), false);
  assert.equal(await exists('vocs.config.ts'), true);
  assert.equal(await exists('src/pages/index.mdx'), true);
  assert.equal(await exists('src/styles.css'), true);
  assert.equal(await exists('src/pages/_mdx-wrapper.tsx'), true);
  assert.equal(await exists('public/img/nava-lockup.svg'), true);
  const config = await readFile(new URL('vocs.config.ts', root), 'utf8');
  assert.match(config, /accentColor:\s*['"]#FE0600['"]/);
  assert.match(config, /colorScheme:\s*['"]light dark['"]/);
  assert.match(readme, /Node\.js 22\.15\+, 24, or 26/);
});

test('ignores the local SDD workspace', async () => {
  const gitignore = await readFile(new URL('.gitignore', root), 'utf8');

  assert.match(gitignore, /\.superpowers\//);
});

test('publishes only the current product routes and audience boundaries', async () => {
  for (const [, page] of requiredRoutes) assert.equal(await exists(page), true, page);
  for (const page of removedPublicPages) assert.equal(await exists(page), false, page);

  assert.deepEqual(
    (await discoverPageRoutes()).sort(),
    requiredRoutes.map(([route]) => route).sort(),
  );

  assert.equal(await exists('src/pages/gateway/operators'), false);
  const gatewayEntries = await readdir(new URL('src/pages/gateway', root), { recursive: true });
  assert.equal(gatewayEntries.some((entry) => entry.toLowerCase().includes('operator')), false);
});

test('does not publish the Validation API migration page', async () => {
  await assert.rejects(access(new URL('src/pages/guardian/validation-api.mdx', root)));

  const { sidebar } = await loadNavigation();
  assert.equal(
    flattenNavigation(sidebar).some((item) => item.link === '/guardian/validation-api'),
    false,
  );
});

test('imports generated navigation from the Vocs config', async () => {
  const config = await readFile(new URL('vocs.config.ts', root), 'utf8');

  assert.match(config, /import\s*{\s*sidebar\s*,\s*topNav\s*}\s*from ['"]\.\/src\/navigation['"]/);
  assert.match(config, /\btopNav,\s*\n\s*sidebar,/);
  assert.doesNotMatch(config, /topNav:\s*\[/);
  assert.doesNotMatch(config, /sidebar:\s*\[/);
});

test('generates sidebar navigation once for every globally listed page', async () => {
  const navigation = await loadNavigation();
  assert.equal(typeof navigation?.buildSidebar, 'function');

  const generated = navigation.buildSidebar(new URL('src/pages/', root));
  const links = flattenNavigation(generated).map((item) => item.link);
  const expected = [
    ...(await discoverPageRoutes()).filter((route) => (
      route !== '/diagram-demo'
      && route !== '/operators'
      && !route.startsWith('/operators/')
    )),
    '/api/guardian',
    '/api/gateway',
  ];

  assert.deepEqual([...new Set(links)].sort(), [...expected].sort());
  assert.equal(links.length, expected.length);

  const exportedLinks = flattenNavigation(navigation.sidebar).map((item) => item.link);
  assert.deepEqual([...new Set(exportedLinks)].sort(), [...expected].sort());
  assert.equal(exportedLinks.length, expected.length);
  assert.equal(exportedLinks.includes('/diagram-demo'), false);

  const source = await readFile(new URL('src/navigation.ts', root), 'utf8');
  assert.doesNotMatch(source, /sidebar\s*=\s*buildSidebar\(new URL/);
});

test('orders Developer Preview products before API', async () => {
  const { sidebar } = await loadNavigation();
  const groupNames = sidebar.map((item) => item.text);

  assert.deepEqual(groupNames, [
    'Start here',
    'Nava Guardian',
    'Nava Intent Guardian',
    'Nava Gateway',
    'NavaClaw',
    'API',
  ]);
  const previewBadge = { text: 'Developer Preview', variant: 'warning' };
  assert.deepEqual(findGroup(sidebar, 'Nava Guardian').badge, previewBadge);
  assert.deepEqual(findGroup(sidebar, 'Nava Intent Guardian').badge, previewBadge);
  assert.equal(findGroup(sidebar, 'Agent Operator Guide'), undefined);
  assert.deepEqual(findGroup(sidebar, 'Nava Gateway').badge, previewBadge);
  assert.deepEqual(findGroup(sidebar, 'NavaClaw').badge, previewBadge);
  assert.equal(findGroup(sidebar, 'Legacy & historical'), undefined);
});

test('adds Intent Guardian as a sidebar-only Developer Preview product', async () => {
  const { sidebar } = await loadNavigation();
  const intentGuardian = findGroup(sidebar, 'Nava Intent Guardian');

  assert.ok(intentGuardian);
  assert.deepEqual(intentGuardian.badge, {
    text: 'Developer Preview',
    variant: 'warning',
  });
  assert.deepEqual(
    flattenNavigation([intentGuardian]).map((item) => item.link),
    ['/intent-guardian/overview'],
  );
  const page = await readFile(
    new URL('src/pages/intent-guardian/overview.mdx', root),
    'utf8',
  );
  assert.match(page, /^# Nava Intent Guardian overview \[Developer Preview\]$/m);
});

test('does not retain obsolete or compatibility material', async () => {
  const { sidebar } = await loadNavigation();
  const navaClaw = findGroup(sidebar, 'NavaClaw');

  assert.deepEqual(flattenNavigation([navaClaw]).map((item) => item.link), ['/guides/nava-claw']);
  assert.equal(findGroup(sidebar, 'Legacy & historical'), undefined);
});

test('derives page labels from headings and removes trailing Vocs badge text', async () => {
  const { sidebar } = await loadNavigation();
  const byLink = new Map(flattenNavigation(sidebar).map((item) => [item.link, item.text]));

  assert.equal(byLink.get('/'), 'Nava');
  assert.equal(byLink.get('/introduction/guardian'), 'What is Nava Guardian?');
  assert.equal(byLink.get('/guardian/overview'), 'Nava Guardian overview');
  assert.equal(byLink.get('/guardian/policy-checks'), 'Policy checks');
  assert.equal(byLink.get('/guardian/execution-ownership'), 'Execution safety');
  assert.equal(byLink.get('/gateway/developers/overview'), 'Nava Gateway developer overview');
  assert.equal(byLink.get('/guides/nava-claw'), 'NavaClaw');
});

test('publishes only implemented or in-review policy checks in organized tables', async () => {
  const catalog = await readFile(new URL('src/pages/guardian/policy-checks.mdx', root), 'utf8');
  const api = await readFile(new URL('src/pages/api-reference/guardian.mdx', root), 'utf8');
  const committedChecks = [
    'Venue',
    'Network',
    'Contract and function',
    'Asset',
    'Recipient',
    'Trade side',
    'Slippage protection',
    'Execution price bound',
    'Leverage',
    'Sanctions',
    'Sink recipient',
    'Per-transaction USD cap',
  ];

  assert.match(catalog, /\| Check \| What it verifies \|/);
  for (const check of committedChecks) {
    assert.match(catalog, new RegExp(`\\| ${check.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')} \\|`));
  }
  assert.match(catalog, /\| Per-transaction USD cap \| The Uniswap action's summed input notional/);
  assert.match(
    catalog,
    /A Hyperliquid `updateLeverage` action does not set leverage above `maxPortfolioLeverage`/,
  );
  assert.doesNotMatch(catalog, /## In review/);

  for (const checkId of [
    'venue',
    'chain',
    'contract_selector',
    'asset',
    'recipient',
    'side',
    'slippage_guard',
    'execution_price_bound',
    'leverage',
    'sanctions',
    'sink_recipient',
    'per_tx_cap',
  ]) {
    assert.ok(api.includes(`| \`${checkId}\` |`), checkId);
  }

  assert.match(api, /\| `per_tx_cap` \| Per-transaction USD cap \| Available \|/);

  for (const unavailable of ['outflow_24h', 'protocol_exposure']) {
    assert.doesNotMatch(catalog, new RegExp(unavailable));
    assert.doesNotMatch(api, new RegExp(unavailable));
  }
});

test('keeps Nava Gateway developer-only and exports the required product top navigation', async () => {
  const { sidebar, topNav } = await loadNavigation();
  const gateway = findGroup(sidebar, 'Nava Gateway');
  const guardian = findGroup(sidebar, 'Nava Guardian');
  const operatorGuide = findGroup(sidebar, 'Agent Operator Guide');

  assert.ok(findGroup(gateway.items, 'Developers'));
  assert.equal(findGroup(gateway.items, 'Operators'), undefined);
  assert.equal(flattenNavigation([gateway]).some((item) => item.link.includes('/operators/')), false);
  assert.equal(operatorGuide, undefined);
  assert.equal(findGroup(guardian.items, 'Agent Operators'), undefined);
  assert.equal(
    flattenNavigation(sidebar).some((item) => (
      item.link === '/operators' || item.link?.startsWith('/operators/')
    )),
    false,
  );
  assert.deepEqual(topNav, [
    { text: 'Start here', link: '/' },
    { text: 'Nava Guardian', link: '/guardian/overview' },
    { text: 'Agent Operator Guide', link: '/operators' },
    { text: 'Developers', link: '/guardian/developers/overview' },
    { text: 'Nava Gateway', link: '/gateway/overview' },
    { text: 'NavaClaw', link: '/guides/nava-claw' },
    { text: 'API', link: '/api/guardian' },
    { text: 'Changelog', link: '/changelog' },
  ]);
});

test('redirects every previous Agent Operator route to the dedicated guide', async () => {
  const config = await readFile(new URL('vocs.config.ts', root), 'utf8');
  const redirects = [
    ['/guardian/operators/overview', '/operators'],
    ['/guardian/operators/register-an-agent', '/operators/register-and-connect'],
    ['/guardian/operators/configure-policies', '/operators/configure-and-review'],
    ['/guardian/operators/review-verdicts', '/operators/investigate-verdicts'],
    ['/guardian/operators/troubleshooting', '/operators/troubleshooting'],
  ];

  for (const [source, destination] of redirects) {
    assert.match(
      config,
      new RegExp(
        `source:\\s*['"]${source.replaceAll('/', '\\/')}['"],\\s*destination:\\s*['"]${destination.replaceAll('/', '\\/')}['"],\\s*status:\\s*301`,
      ),
    );
  }
});

test('uses the current Vocs full-width contract with the page outline enabled', async () => {
  const operatorPages = requiredRoutes
    .filter(([route]) => route === '/operators' || route.startsWith('/operators/'))
    .map(([, page]) => page);

  for (const page of operatorPages) {
    const contents = await readFile(new URL(page, root), 'utf8');
    assert.match(contents, /^showSidebar:\s*false$/m, page);
    assert.match(contents, /^outline:\s*true$/m, page);
    assert.match(contents, /^content:\s*\n\s+width:\s*full$/m, page);
    assert.doesNotMatch(contents, /^showOutline:/m, page);
  }
});

test('maps operator specimens to the Nava Guardian product interface', async () => {
  const specimens = await readFile(
    new URL('src/components/OperatorSpecimens.tsx', root),
    'utf8',
  );

  for (const productLabel of [
    'Register your agent',
    'Connect Wallets',
    'Attached wallets',
    'Configure your policy',
    'Pick a starting template',
    'Per-transaction cap',
    'Per-period spend cap',
    'White-listed recipients',
    'Dashboard',
    'Total checks',
    'Success rate',
    'Recent Activity',
    'Verifications History',
    'Verdict detail',
    'Sending wallet',
    'Recipient address NOT included in recipient allowlist',
    'Policy version history',
  ]) {
    assert.match(specimens, new RegExp(productLabel, 'i'), productLabel);
  }

  assert.doesNotMatch(specimens, /Treasury swapper/i);
  assert.doesNotMatch(specimens, /Leverage exceeds policy/i);
  assert.match(specimens, /agents\.reduce\(\(total, agent\) => total \+ agent\.approved/);
  assert.match(specimens, /selectedRow\.policy/);
  assert.match(specimens, /selectedRow\.wallet/);
  assert.match(specimens, /selectedRow\.checks\.map/);

  const styles = await readFile(new URL('src/styles.css', root), 'utf8');
  assert.match(
    styles,
    /@container guardian-preview \(width < 38rem\)[\s\S]*?\.guardian-verification-stage\.is-open \.guardian-verification-table\s*\{[\s\S]*?opacity:\s*1/,
  );
});

test('publishes the requested product language without rollout or branch caveats', async () => {
  const homepage = await readFile(new URL('src/pages/index.mdx', root), 'utf8');
  const architecture = await readFile(
    new URL('src/pages/introduction/architecture-overview.mdx', root),
    'utf8',
  );
  const guardianIntroduction = await readFile(
    new URL('src/pages/introduction/guardian.mdx', root),
    'utf8',
  );
  const guardianOverview = await readFile(
    new URL('src/pages/guardian/overview.mdx', root),
    'utf8',
  );
  const executionSafety = await readFile(
    new URL('src/pages/guardian/execution-ownership.mdx', root),
    'utf8',
  );
  const publicPages = (await readdir(new URL('src/pages/', root), { recursive: true }))
    .filter((entry) => /\.mdx?$/.test(entry));

  assert.match(guardianIntroduction, /^# What is Nava Guardian\? \[Developer Preview\]$/m);
  assert.match(homepage, /Deterministic policy verdicts for agentic finance/);
  assert.match(homepage, /Build agent action flows with Nava Guardian/);
  assert.match(homepage, />Products</);
  assert.ok(homepage.indexOf('<h3>Nava Guardian</h3>') < homepage.indexOf('<h3>Nava Gateway</h3>'));
  assert.ok(homepage.indexOf('<h3>Nava Gateway</h3>') < homepage.indexOf('<h3>NavaClaw</h3>'));
  assert.doesNotMatch(homepage, /The builder owns execution/);
  assert.match(homepage, /href="\/guardian\/execution-ownership"/);
  assert.match(executionSafety, /^# Execution safety \[Developer Preview\]$/m);
  assert.match(executionSafety, /^## Current preview boundary$/m);
  const previewBoundary = /The preview version of Nava Guardian is \*\*verdict-only and advisory\*\*\. See\s+\[Execution safety\]\(\/guardian\/execution-ownership\) for the handoff from verdict to execution\./;
  assert.match(guardianIntroduction, previewBoundary);
  assert.match(guardianOverview, previewBoundary);
  assert.doesNotMatch(guardianOverview, /:badge\[Advisory\]/i);
  assert.match(executionSafety, /The preview version of Nava Guardian is \*\*verdict-only and advisory\*\*\./);
  assert.doesNotMatch(executionSafety, /\[Execution ownership\]/i);
  assert.match(
    executionSafety,
    /work with agent builders to support execution gating according to their requirements[^.]*MCP[^.]*onchain escrow[^.]*TEE/i,
  );
  assert.doesNotMatch(architecture, /integrating builder remains responsible/);

  const softenedBoundaryPages = [
    'introduction/guardian.mdx',
    'guardian/overview.mdx',
    'guardian/developers/overview.mdx',
    'operators/index.mdx',
    'operators/investigate-verdicts.mdx',
    'operators/troubleshooting.mdx',
    'guardian/execution-ownership.mdx',
  ];
  for (const relativePath of softenedBoundaryPages) {
    const contents = await readFile(new URL(`src/pages/${relativePath}`, root), 'utf8');
    assert.match(contents, /The preview version of Nava Guardian is \*\*verdict-only and advisory\*\*\./, relativePath);
    if (relativePath !== 'guardian/execution-ownership.mdx') {
      assert.match(contents, /\[Execution safety\]\(\/guardian\/execution-ownership\)/, relativePath);
    }
  }

  const prohibitedPublicLanguage = [
    /release[- ]candidate/i,
    /\bbranches?\b/i,
    /tim\/stateless/i,
    /feat\/per/i,
    /\brollout\b/i,
    /confirm[^.\n]*base URL/i,
    /workspace owners/i,
    /Nava-Claw/,
    /\blegacy\b/i,
    /\bhistorical\b/i,
    /\bOrion\b/i,
    /\bNavaChain\b/i,
    /\[Execution ownership\]\(\/guardian\/execution-ownership\)/i,
    /today's verdict-only Guardian/i,
  ];

  for (const relativePath of publicPages) {
    const contents = await readFile(new URL(`src/pages/${relativePath.replaceAll('\\', '/')}`, root), 'utf8');
    for (const pattern of prohibitedPublicLanguage) {
      assert.doesNotMatch(contents, pattern, relativePath);
    }
  }
});

test('publishes the approved landing hierarchy and branded production diagrams', async () => {
  const homepage = await readFile(new URL('src/pages/index.mdx', root), 'utf8');
  const productionDiagramPages = [
    {
      path: 'src/pages/introduction/architecture-overview.mdx',
      components: ['BrandedSystemArchitectureDiagram', 'BrandedTransactionLifecycleDiagram'],
    },
    {
      path: 'src/pages/guardian/overview.mdx',
      components: ['BrandedVerdictLifecycleDiagram'],
    },
    {
      path: 'src/pages/guardian/developers/overview.mdx',
      components: ['BrandedBoundaryDiagram'],
    },
    {
      path: 'src/pages/gateway/developers/payment-lifecycle.mdx',
      components: ['BrandedPaymentLifecycleDiagram'],
    },
  ];

  assert.match(homepage, /<h1[^>]*>Choose your integration path\.<\/h1>/);
  assert.doesNotMatch(homepage, /^# Deterministic policy verdicts for agentic finance\.$/m);

  for (const page of productionDiagramPages) {
    const contents = await readFile(new URL(page.path, root), 'utf8');
    assert.doesNotMatch(contents, /```mermaid/, page.path);
    for (const component of page.components) {
      assert.match(contents, new RegExp(`<${component} \\/>`), `${page.path}: ${component}`);
    }
  }
});

test('keeps internal Guardian implementation and rollout details out of public contracts', async () => {
  const guardianApi = await readFile(
    new URL('src/pages/api-reference/guardian.mdx', root),
    'utf8',
  );
  const guardianPages = (await readdir(new URL('src/pages/guardian/', root), { recursive: true }))
    .filter((entry) => /\.mdx?$/.test(entry));
  const publicContractPages = [
    ['api-reference/guardian.mdx', guardianApi],
    ...await Promise.all(guardianPages.map(async (relativePath) => [
      `guardian/${relativePath.replaceAll('\\', '/')}`,
      await readFile(new URL(`src/pages/guardian/${relativePath.replaceAll('\\', '/')}`, root), 'utf8'),
    ])),
  ];
  const prohibitedInternalLanguage = [
    /Source status for checks/i,
    /\bphase-one\b/i,
    /\bunder review\b/i,
    /not yet a current guarantee/i,
    /Internal evaluator boundary/i,
    /evaluator (?:endpoint|behind)/i,
    /\bPOST \/validate\b/i,
    /adding evaluator nodes/i,
    /internal implementation detail/i,
    /ApprovalsController/,
    /runtime decorators/i,
    /sparse authoring DTO/i,
    /legacy-named/i,
    /server-only/i,
    /at this revision/i,
  ];

  for (const [relativePath, contents] of publicContractPages) {
    for (const pattern of prohibitedInternalLanguage) {
      assert.doesNotMatch(contents, pattern, relativePath);
    }
  }

  assert.doesNotMatch(guardianApi, /^\|\s*`(?:user|orion)`\s*\|\s*approval\[\]/m);
  assert.doesNotMatch(guardianApi, /"(?:user|orion)"\s*:\s*\[\]/);

  const verdictGuide = await readFile(
    new URL('src/pages/guardian/developers/handle-verdicts.mdx', root),
    'utf8',
  );
  assert.doesNotMatch(verdictGuide, /legacy `(?:user|orion)`/i);
  assert.doesNotMatch(verdictGuide, /"(?:user|orion)"\s*:\s*\[\]/);

  const homepage = await readFile(new URL('src/pages/index.mdx', root), 'utf8');
  assert.doesNotMatch(homepage, /Gateway evaluators/i);
});

test('presents glossary concepts as human-readable headings without code-name echoes', async () => {
  const keyTerms = await readFile(new URL('src/pages/introduction/key-terms.mdx', root), 'utf8');
  const concepts = [
    'Verification request',
    'Request hash',
    'Intent',
    'Proposed action',
    'Decoded transaction',
    'Verification verdict',
    'Verification trace',
    'Check result',
    'Primary failure',
    'Verification policy',
    'Verification record',
    'Execution approval',
    'Execution mode',
    'Execution status',
    'Transaction hash',
  ];

  assert.doesNotMatch(keyTerms, /^\*\*[^*]+\*\* \(`[^`]+`\):/m);
  for (const concept of concepts) {
    assert.match(keyTerms, new RegExp(`^### ${concept}$`, 'm'));
  }

  assert.match(keyTerms, /### Request hash[\s\S]*?`requestHash`/);
  assert.match(keyTerms, /### Verification verdict[\s\S]*?`outcome`/);
  assert.match(keyTerms, /### Primary failure[\s\S]*?`reasonCode`/);
});

test('rejects duplicate routes derived from distinct filesystem pages', async () => {
  const { buildSidebar } = await loadNavigation();
  const fixtures = [
    {
      pages: {
        'guardian/collision.mdx': 'First collision',
        'guardian/collision/index.mdx': 'Second collision',
      },
      route: '/guardian/collision',
    },
    {
      pages: {
        'guardian/collision.md': 'Markdown collision',
        'guardian/collision.mdx': 'MDX collision',
      },
      route: '/guardian/collision',
    },
  ];

  for (const fixture of fixtures) {
    const temp = await createPagesFixture(fixture.pages);
    try {
      assert.throws(
        () => buildSidebar(temp.pagesDir),
        new RegExp(`Duplicate documentation route "${fixture.route}"`),
      );
    } finally {
      await temp.remove();
    }
  }
});

test('rejects a direct Gateway operators page at the exact route boundary', async () => {
  const { buildSidebar } = await loadNavigation();
  const temp = await createPagesFixture({
    'gateway/operators.mdx': 'Gateway operators',
  });

  try {
    assert.throws(
      () => buildSidebar(temp.pagesDir),
      /Gateway operator documentation cannot appear in navigation/,
    );
  } finally {
    await temp.remove();
  }
});

test('uses the public Vocs theme attribute without styling generated implementation selectors', async () => {
  const stylePaths = (await readdir(new URL('src', root), { recursive: true }))
    .filter((entry) => entry.endsWith('.css'))
    .filter((entry) => !entry.split(/[\\/]/).includes('node_modules'))
    .map((entry) => join('src', entry));

  assert.ok(stylePaths.length > 0, 'expected at least one project-owned CSS file under src');

  for (const stylePath of stylePaths) {
    const styles = await readFile(new URL(stylePath.replaceAll('\\', '/'), root), 'utf8');
    assert.match(styles, /:root\[data-vocs-theme="light"\]/, stylePath);
    assert.match(styles, /:root\[data-vocs-theme="dark"\]/, stylePath);
    assert.doesNotMatch(styles, /\[data-v-[a-z0-9-]+\]/i, stylePath);
  }
});

test('keeps MDX blocks and the project footer as direct Layout children', async () => {
  const wrapper = await readFile(new URL('src/pages/_mdx-wrapper.tsx', root), 'utf8');
  const styles = await readFile(new URL('src/styles.css', root), 'utf8');

  assert.match(wrapper, /<Layout>\s*{children}\s*<OutlineFooter\s*\/>\s*<Footer\s*\/>\s*<\/Layout>/);
  assert.doesNotMatch(wrapper, /className=["']nava-docs["']/);
  assert.doesNotMatch(styles, /\.nava-docs\b/);
  assert.match(styles, /main\s*>\s*article/);
  assert.match(styles, /text-wrap:\s*pretty/);
});

test('normalizes invalid framework CSS preloads without touching valid link tags', async () => {
  const { normalizeStylePreloads } = await loadStylePreloadNormalizer();
  const html = [
    '<link rel="preload" href="/vocs.css" as="stylesheet">',
    "<link as='stylesheet' href='/nava.css' rel='preload'>",
    ':HL["/server.css","stylesheet"]',
    String.raw`:HL[\"/hydrated.css\",\"stylesheet\"]`,
    '<link rel="preload" href="/logo.svg" as="image">',
    '<link rel="stylesheet" href="/site.css">',
  ].join('');

  assert.equal(
    normalizeStylePreloads(html),
    [
      '<link rel="preload" href="/vocs.css" as="style">',
      "<link as='style' href='/nava.css' rel='preload'>",
      ':HL["/server.css","style"]',
      String.raw`:HL[\"/hydrated.css\",\"style\"]`,
      '<link rel="preload" href="/logo.svg" as="image">',
      '<link rel="stylesheet" href="/site.css">',
    ].join(''),
  );
});

test('normalizes late stylesheet preload assignments before the browser validates them', async () => {
  const { preloadCompatibilityScript } = await import('../src/preload-compatibility.ts');

  class FakeElement {
    attributes = new Map();

    setAttribute(name, value) {
      this.attributes.set(name, value);
    }
  }

  class FakeLinkElement extends FakeElement {
    #as = '';

    get as() {
      return this.#as;
    }

    set as(value) {
      this.#as = value;
    }
  }

  runInNewContext(preloadCompatibilityScript, {
    Element: FakeElement,
    HTMLLinkElement: FakeLinkElement,
  });

  const propertyLink = new FakeLinkElement();
  propertyLink.as = 'stylesheet';
  assert.equal(propertyLink.as, 'style');

  const attributeLink = new FakeLinkElement();
  attributeLink.setAttribute('as', 'stylesheet');
  assert.equal(attributeLink.attributes.get('as'), 'style');

  const unrelatedElement = new FakeElement();
  unrelatedElement.setAttribute('as', 'stylesheet');
  assert.equal(unrelatedElement.attributes.get('as'), 'stylesheet');
});

test('does not add Gateway operator documentation', async () => {
  const config = await readFile(new URL('vocs.config.ts', root), 'utf8');

  assert.doesNotMatch(config, /Gateway Operators/i);
});

test('does not retain pnpm patched-dependency configuration', async () => {
  assert.equal(await exists('pnpm-workspace.yaml'), false);
});

test('does not retain a Vocs package patch', async () => {
  assert.equal(await exists('patches/vocs@2.6.0.patch'), false);
});

test('does not retain the compatibility page or redirect', async () => {
  const config = await readFile(new URL('vocs.config.ts', root), 'utf8');

  assert.equal(await exists('src/pages/introduction/what-is-nava.mdx'), false);
  assert.doesNotMatch(config, /source:\s*['"]\/introduction\/what-is-nava['"]/);
});

test('normalizes the exact configured malformed Windows MDX-wrapper import', () => {
  const wrapperPath = 'C:/tmp/docs repo/src/pages/_mdx-wrapper.tsx';
  const malformedImport = `C:${'\t'}mpdocs reposrcpages_mdx-wrapper.tsx`;

  assert.equal(normalizeMdxWrapperImportSource(malformedImport, wrapperPath), wrapperPath);
});

test('normalizes configured wrapper imports containing multicharacter JS escapes', () => {
  const cases = [
    {
      wrapperPath: 'C:/tmp/x64/src/pages/_mdx-wrapper.tsx',
      malformedImport: `C:${'\t'}mpdsrcpages_mdx-wrapper.tsx`,
    },
    {
      wrapperPath: 'C:/tmp/u0061/src/pages/_mdx-wrapper.tsx',
      malformedImport: `C:${'\t'}mpasrcpages_mdx-wrapper.tsx`,
    },
  ];

  for (const { wrapperPath, malformedImport } of cases) {
    assert.equal(normalizeMdxWrapperImportSource(malformedImport, wrapperPath), wrapperPath);
  }
});

test('leaves every other MDX-wrapper import source unchanged', () => {
  const wrapperPath = 'C:/tmp/docs repo/src/pages/_mdx-wrapper.tsx';
  const sources = [
    './_mdx-wrapper.tsx',
    'package/_mdx-wrapper.tsx',
    '/repo/src/pages/_mdx-wrapper.tsx',
    wrapperPath,
    String.raw`D:\tmp\other-repo\src\pages\_mdx-wrapper.tsx`,
    `D:${'\t'}mpother-reposrcpages_mdx-wrapper.tsx`,
  ];

  for (const source of sources) {
    assert.equal(normalizeMdxWrapperImportSource(source, wrapperPath), source);
  }
});

test('decodes file URL pathnames before deriving the wrapper fallback path', async () => {
  const helper = await import('../src/recma-normalize-windows-imports.ts');

  assert.equal(typeof helper.decodeFileUrlPathname, 'function');
  assert.equal(
    helper.decodeFileUrlPathname('/C:/Work%20Vault/docs%20site/src/pages/_mdx-wrapper.tsx'),
    'C:/Work Vault/docs site/src/pages/_mdx-wrapper.tsx',
  );
  assert.equal(
    helper.decodeFileUrlPathname('/srv/docs%20site/src/pages/_mdx-wrapper.tsx'),
    '/srv/docs site/src/pages/_mdx-wrapper.tsx',
  );
});

test('uses direct dark-ink fills in the light-theme lockup', async () => {
  const logo = await readFile(new URL('public/img/nava-lockup-light.svg', root), 'utf8');
  const paths = logo.match(/<path\b[^>]*>/g) ?? [];

  assert.equal(paths.length, 2);
  for (const path of paths) assert.match(path, /fill=["']#171312["']/);
  assert.doesNotMatch(logo, /<style\b/);
  assert.doesNotMatch(logo, /fill=["']white["']/);
});

test('defines a Playwright visual-regression script', async () => {
  const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));

  assert.equal(typeof pkg.scripts['test:visual'], 'string');
  assert.match(pkg.scripts['test:visual'], /playwright test/);
  assert.equal(typeof pkg.devDependencies['@playwright/test'], 'string');
});

test('defines a Playwright visual-regression configuration', async () => {
  assert.equal(await exists('playwright.config.ts'), true);
});

test('always starts a fresh isolated visual server', async () => {
  const config = await readFile(new URL('playwright.config.ts', root), 'utf8');

  assert.match(config, /reuseExistingServer:\s*false/);
  assert.doesNotMatch(config, /reuseExistingServer:\s*true/);
});

test('defines a Playwright visual-regression spec', async () => {
  assert.equal(await exists('tests/visual/docs.spec.ts'), true);
});

test('stabilizes screenshots with post-hydration project CSS instead of fixed sleeps', async () => {
  const [config, spec, captureCss] = await Promise.all([
    readFile(new URL('playwright.config.ts', root), 'utf8'),
    readFile(new URL('tests/visual/docs.spec.ts', root), 'utf8'),
    readFile(new URL('tests/visual/capture-stability.css', root), 'utf8'),
  ]);

  assert.match(config, /animations:\s*['"]allow['"]/);
  assert.match(config, /caret:\s*['"]initial['"]/);
  assert.match(spec, /addStyleTag/);
  assert.doesNotMatch(spec, /waitForTimeout/);
  assert.match(captureCss, /animation-duration:\s*0s\s*!important/);
  assert.match(captureCss, /transition-duration:\s*0s\s*!important/);
  assert.match(captureCss, /caret-color:\s*transparent\s*!important/);
});

test('remaps only the canonical origin derived from the generated base href', async () => {
  const spec = await readFile(new URL('tests/visual/docs.spec.ts', root), 'utf8');

  assert.match(spec, /build\/public\/index\.html/);
  assert.match(spec, /generatedBaseHref/);
  assert.match(spec, /requestedUrl\.origin !== canonicalDocsUrl\.origin/);
  assert.doesNotMatch(spec, /navalabs\.github\.io/);
});

test('fails visual tests on every unexpected browser runtime error channel', async () => {
  const spec = await readFile(new URL('tests/visual/docs.spec.ts', root), 'utf8');

  assert.match(spec, /page\.on\(['"]console['"]/);
  assert.match(spec, /page\.on\(['"]requestfailed['"]/);
  assert.match(spec, /page\.on\(['"]response['"]/);
  assert.match(spec, /consoleErrors/);
  assert.match(spec, /failedRequests/);
  assert.match(spec, /localResponseErrors/);
});

test('commits six platform-neutral Playwright baselines', async () => {
  const snapshotsDirectory = 'tests/visual/docs.spec.ts-snapshots';
  const expectedSnapshots = [
    'home-light-desktop.png',
    'home-dark-desktop.png',
    'home-mobile.png',
    'guardian-developer.png',
    'gateway-developer.png',
    'execution-ownership.png',
  ];
  const config = await readFile(new URL('playwright.config.ts', root), 'utf8');

  assert.equal(await isDirectory(snapshotsDirectory), true);
  for (const snapshot of expectedSnapshots) {
    assert.equal(await exists(`${snapshotsDirectory}/${snapshot}`), true, snapshot);
  }
  assert.match(config, /snapshotPathTemplate:/);
  assert.match(config, /process\.platform !== ['"]win32['"]/);
  assert.doesNotMatch(config, /\{platform\}|snapshotSuffix/);
  const committedSnapshots = await readdir(new URL(`${snapshotsDirectory}/`, root));
  assert.equal(committedSnapshots.some((snapshot) => /-win32\.png$/.test(snapshot)), false);
});

test('pins a Windows docs-quality workflow and frozen pnpm install', async () => {
  const workflow = await readFile(new URL('.github/workflows/docs-quality.yml', root), 'utf8');

  assert.match(workflow, /runs-on:\s*windows-2025/);
  assert.match(workflow, /version:\s*10\.33\.3/);
  assert.match(workflow, /pnpm install --frozen-lockfile/);
  assert.match(workflow, /pnpm exec playwright install chromium/);
  for (const command of [
    'pnpm test:claims',
    'pnpm check:claims',
    'pnpm test:vocs',
    'pnpm test:examples',
    'pnpm test:interactive',
    'pnpm typecheck',
    'pnpm test:dev',
    'pnpm build',
    'pnpm test:visual',
  ]) {
    assert.match(workflow, new RegExp(command.replaceAll(':', '\\:')));
  }
});

test('documents current setup and project-owned Vocs boundaries', async () => {
  const readme = await readFile(new URL('README.md', root), 'utf8');

  assert.doesNotMatch(readme, /pnpm-workspace\.yaml|patches\/vocs|Vocs package patch/i);
  for (const expected of [
    'src/recma-normalize-windows-imports.ts',
    'src/styles.css',
    'src/navigation.ts',
    'pnpm install --frozen-lockfile',
    'pnpm typecheck',
    'pnpm test:dev',
    'pnpm test:visual',
  ]) {
    assert.match(readme, new RegExp(expected.replaceAll('.', '\\.')));
  }
});

test('typechecks every project-owned TypeScript and TSX surface', async () => {
  const tsconfig = JSON.parse(await readFile(new URL('tsconfig.json', root), 'utf8'));

  assert.ok(tsconfig.include.includes('playwright.config.ts'));
  assert.ok(tsconfig.include.includes('vocs.config.ts'));
  assert.ok(tsconfig.include.includes('src/**/*.ts'));
  assert.ok(tsconfig.include.includes('src/**/*.tsx'));
  assert.ok(tsconfig.include.includes('tests/**/*.ts'));
  assert.ok(tsconfig.exclude.includes('src/pages.gen.ts'));
  for (const generatedDirectory of ['.vocs', 'build', 'dist', 'node_modules']) {
    assert.ok(tsconfig.exclude.includes(generatedDirectory));
  }
});

test('pins the package manager and validates deployable build routes', async () => {
  const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));

  assert.equal(pkg.packageManager, 'pnpm@10.33.3');
  assert.match(pkg.scripts.build, /check:deploy-output/);
  assert.equal(typeof pkg.scripts['check:deploy-output'], 'string');
  assert.equal(await exists('scripts/check-deploy-output.mjs'), true);
  assert.equal(await exists('scripts/check-deploy-output.test.mjs'), true);
});

test('keeps Developer Preview labels visible on current deep links', async () => {
  const reviewVerdicts = await readFile(
    new URL('src/pages/operators/investigate-verdicts.mdx', root),
    'utf8',
  );
  const troubleshooting = await readFile(
    new URL('src/pages/operators/troubleshooting.mdx', root),
    'utf8',
  );

  assert.match(reviewVerdicts, /Developer Preview workflow/);
  assert.match(troubleshooting, /Developer Preview workflow/);
});
