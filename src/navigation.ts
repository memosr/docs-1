import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export type NavigationBadge = {
  text: string;
  variant?: 'info' | 'warning' | 'success' | 'danger';
};

export type NavigationItem = {
  text: string;
  link?: string;
  items?: NavigationItem[];
  badge?: NavigationBadge;
};

export type TopNavigationItem = {
  text: string;
  link: string;
};

const generatedApiPages: NavigationItem[] = [
  { text: 'Nava Guardian API', link: '/api/guardian' },
  { text: 'Nava Gateway API', link: '/api/gateway' },
];

type Page = Required<Pick<NavigationItem, 'text' | 'link'>>;

// Keep the deployed config independent from the source filesystem. The tests
// compare this manifest with the page tree and fail if either side changes.
const currentPages: Page[] = [
  { text: 'Nava', link: '/' },
  { text: 'Documentation changelog', link: '/changelog' },
  { text: 'Diagram system comparison', link: '/diagram-demo' },
  { text: 'Architecture Overview', link: '/introduction/architecture-overview' },
  { text: 'What is Nava Guardian?', link: '/introduction/guardian' },
  { text: 'Key Terms', link: '/introduction/key-terms' },
  { text: 'Nava Guardian overview', link: '/guardian/overview' },
  { text: 'Policy checks', link: '/guardian/policy-checks' },
  { text: 'Execution safety', link: '/guardian/execution-ownership' },
  { text: 'Extending Nava Guardian', link: '/guardian/extending-the-guardian' },
  { text: 'Agent Operator Guide', link: '/operators' },
  { text: 'Register and connect', link: '/operators/register-and-connect' },
  { text: 'Configure and review', link: '/operators/configure-and-review' },
  { text: 'Monitor activity', link: '/operators/monitor-activity' },
  { text: 'Investigate verdicts', link: '/operators/investigate-verdicts' },
  { text: 'Change a policy', link: '/operators/change-policy' },
  { text: 'Troubleshooting', link: '/operators/troubleshooting' },
  { text: 'Nava Guardian developer overview', link: '/guardian/developers/overview' },
  { text: 'Submit a proposed action', link: '/guardian/developers/submit-an-action' },
  { text: 'Handle Nava Guardian verdicts', link: '/guardian/developers/handle-verdicts' },
  { text: 'Nava Guardian policy model', link: '/guardian/developers/policy-model' },
  { text: 'Nava SDK', link: '/sdk/overview' },
  { text: 'Nava CLI', link: '/sdk/cli' },
  { text: 'Nava MCP server', link: '/sdk/mcp' },
  { text: 'The bundled agent skill', link: '/sdk/agent-skill' },
  { text: 'TypeScript API', link: '/sdk/typescript' },
  { text: 'Protocol adapters', link: '/sdk/protocol-adapters' },
  { text: 'Nava Gateway', link: '/gateway/overview' },
  { text: 'Nava Gateway developer overview', link: '/gateway/developers/overview' },
  { text: 'Protect a resource server', link: '/gateway/developers/protect-a-resource-server' },
  { text: 'Integrate an existing facilitator', link: '/gateway/developers/integrate-a-facilitator' },
  { text: 'Nava Gateway payment lifecycle', link: '/gateway/developers/payment-lifecycle' },
  { text: 'Nava Gateway security and limitations', link: '/gateway/developers/security-and-limitations' },
  { text: 'NavaClaw', link: '/guides/nava-claw' },
  { text: 'Nava Guardian API reference', link: '/api-reference/guardian' },
  { text: 'Nava Gateway API reference', link: '/api-reference/gateway' },
];

const currentApiRoutes = new Set(['/api-reference/guardian', '/api-reference/gateway']);
const developerPreviewBadge: NavigationBadge = { text: 'Developer Preview', variant: 'warning' };

const pageOrder = new Map([
  ['/', 0],
  ['changelog', 40],
  ['overview', 0],
  ['policy-checks', 3],
  ['execution-ownership', 5],
  ['architecture-overview', 10],
  ['guardian', 20],
  ['key-terms', 30],
  ['operators', 0],
  ['register-and-connect', 10],
  ['configure-and-review', 20],
  ['monitor-activity', 30],
  ['investigate-verdicts', 40],
  ['change-policy', 50],
  ['troubleshooting', 60],
  ['cli', 10],
  ['mcp', 20],
  ['agent-skill', 30],
  ['typescript', 40],
  ['protocol-adapters', 50],
  ['submit-an-action', 10],
  ['handle-verdicts', 20],
  ['policy-model', 30],
  ['protect-a-resource-server', 10],
  ['integrate-a-facilitator', 20],
  ['payment-lifecycle', 30],
  ['security-and-limitations', 40],
]);

function pagePriority(page: Page) {
  return pageOrder.get(page.link === '/' ? '/' : page.link.split('/').at(-1)!) ?? 100;
}

function sortPages(pages: Page[]) {
  return pages.sort((left, right) => (
    pagePriority(left) - pagePriority(right)
      || left.text.localeCompare(right.text)
  ));
}

function discoverPages(pagesDir: URL): Page[] {
  const rootPath = fileURLToPath(pagesDir);
  const files: string[] = [];
  const sourceByRoute = new Map<string, string>();

  function visit(directory: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const entryPath = join(directory, entry.name);
      if (entry.isDirectory()) visit(entryPath);
      else if (/\.mdx?$/i.test(entry.name)) files.push(entryPath);
    }
  }

  visit(rootPath);

  return files.map((file) => {
    const relativePath = relative(rootPath, file).replaceAll('\\', '/');
    const withoutExtension = relativePath.slice(0, -extname(relativePath).length);
    const routePath = withoutExtension === 'index'
      ? ''
      : withoutExtension.replace(/\/index$/, '');
    const link = `/${routePath}`;
    const contents = readFileSync(file, 'utf8');
    const heading = contents.match(/^#\s+(.+?)\s*$/m)?.[1]
      ?? contents.match(/^title:\s*['"]?(.+?)['"]?\s*$/m)?.[1];

    if (!heading) throw new Error(`Navigation page is missing an H1 heading: ${relativePath}`);

    const existingSource = sourceByRoute.get(link);
    if (existingSource) {
      throw new Error(
        `Duplicate documentation route "${link}" from ${existingSource} and ${relativePath}`,
      );
    }
    sourceByRoute.set(link, relativePath);

    return {
      text: heading.replace(/\s+\[[^\]]+\]\s*$/, ''),
      link,
    };
  });
}

function group(text: string, items: NavigationItem[]): NavigationItem {
  return { text, items };
}

function pagesUnder(pages: Page[], prefix: string) {
  return sortPages(pages.filter((page) => page.link.startsWith(prefix)));
}

function directPages(pages: Page[], prefix: string) {
  return sortPages(pages.filter((page) => !page.link.slice(prefix.length).includes('/')));
}

function buildSidebarFromPages(pages: Page[]): NavigationItem[] {
  const navigablePages = pages.filter((page) => page.link !== '/diagram-demo');
  const startHere = navigablePages.filter((page) => (
    page.link === '/'
      || page.link === '/changelog'
      || /^\/introduction\/(?:architecture-overview|guardian|key-terms)$/.test(page.link)
  ));
  const guardian = pagesUnder(navigablePages, '/guardian/');
  const operators = navigablePages.filter((page) => (
    page.link === '/operators' || page.link.startsWith('/operators/')
  ));
  const gateway = pagesUnder(navigablePages, '/gateway/');
  const sdk = pagesUnder(navigablePages, '/sdk/');
  const navaClaw = navigablePages.filter((page) => page.link === '/guides/nava-claw');
  const currentApi = sortPages(navigablePages.filter((page) => currentApiRoutes.has(page.link)));

  if (gateway.some((page) => /^\/gateway\/operators(?:\/|$)/.test(page.link))) {
    throw new Error('Gateway operator documentation cannot appear in navigation');
  }

  const classified = new Set([
    ...startHere,
    ...guardian,
    ...operators,
    ...gateway,
    ...sdk,
    ...navaClaw,
    ...currentApi,
  ].map((page) => page.link));
  const unclassified = navigablePages.filter((page) => !classified.has(page.link));

  if (unclassified.length > 0) {
    throw new Error(`Unclassified documentation routes: ${unclassified.map((page) => page.link).join(', ')}`);
  }

  const guardianDirect = directPages(guardian, '/guardian/');
  const guardianOverview = guardianDirect.filter((page) => page.link === '/guardian/overview');
  const guardianChecks = guardianDirect.filter((page) => page.link === '/guardian/policy-checks');
  const guardianOther = guardianDirect.filter((page) => (
    page.link !== '/guardian/overview' && page.link !== '/guardian/policy-checks'
  ));
  const gatewayDirect = directPages(gateway, '/gateway/');

  return [
    group('Start here', sortPages(startHere)),
    {
      ...group('Nava Guardian', [
        ...guardianOverview,
        ...guardianChecks,
        group('Developers', pagesUnder(guardian, '/guardian/developers/')),
        ...guardianOther,
      ]),
      badge: developerPreviewBadge,
    },
    {
      ...group('Nava SDK', sdk),
      badge: developerPreviewBadge,
    },
    {
      ...group('Nava Gateway', [
        ...gatewayDirect,
        group('Developers', pagesUnder(gateway, '/gateway/developers/')),
      ]),
      badge: developerPreviewBadge,
    },
    {
      ...group('NavaClaw', navaClaw),
      badge: developerPreviewBadge,
    },
    group('API', [...generatedApiPages, ...currentApi]),
  ];
}

export function buildSidebar(pagesDir: URL): NavigationItem[] {
  return buildSidebarFromPages(discoverPages(pagesDir));
}

export const sidebar = buildSidebarFromPages(currentPages);

export const topNav: TopNavigationItem[] = [
  { text: 'Start here', link: '/' },
  { text: 'Nava Guardian', link: '/guardian/overview' },
  { text: 'Agent Operator Guide', link: '/operators' },
  { text: 'Developers', link: '/guardian/developers/overview' },
  { text: 'Nava SDK', link: '/sdk/overview' },
  { text: 'Nava Gateway', link: '/gateway/overview' },
  { text: 'NavaClaw', link: '/guides/nava-claw' },
  { text: 'API', link: '/api/guardian' },
  { text: 'Changelog', link: '/changelog' },
];
