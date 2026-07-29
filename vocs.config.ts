import { Embedding, Feedback, Retriever, defineConfig } from 'vocs/config';

import {
  decodeFileUrlPathname,
  recmaNormalizeWindowsMdxWrapperImports,
} from './src/recma-normalize-windows-imports';
import { sidebar, topNav } from './src/navigation';
import { docsChangelog } from './src/changelog';
import { preloadCompatibilityScript } from './src/preload-compatibility';
import { docsSiteUrl, resolveDocsBaseUrl } from './scripts/site-url.mjs';

const mdxWrapperPath = decodeFileUrlPathname(
  new URL('./src/pages/_mdx-wrapper.tsx', import.meta.url).pathname,
);

const feedback = process.env.SLACK_FEEDBACK_WEBHOOK
  ? Feedback.slack({ webhookUrl: process.env.SLACK_FEEDBACK_WEBHOOK })
  : undefined;

const ai = process.env.DOCS_ENABLE_AI_SEARCH === 'true' && process.env.OPENAI_API_KEY
  ? {
      retriever: Retriever.local({
        embedding: Embedding.openai({ apiKey: process.env.OPENAI_API_KEY }),
      }),
    }
  : undefined;

const siteUrl = docsSiteUrl;
const fontPreloads = [
  {
    rel: 'preload' as const,
    href: '/fonts/muoto/Muoto-Regular.woff2',
    as: 'font' as const,
    type: 'font/woff2',
    crossorigin: 'anonymous' as const,
  },
  {
    rel: 'preload' as const,
    href: '/fonts/muoto/Muoto-Bold.woff2',
    as: 'font' as const,
    type: 'font/woff2',
    crossorigin: 'anonymous' as const,
  },
  {
    rel: 'preload' as const,
    href: '/fonts/muoto/MuotoMono-Regular.woff2',
    as: 'font' as const,
    type: 'font/woff2',
    crossorigin: 'anonymous' as const,
  },
  {
    rel: 'preload' as const,
    href: '/fonts/muoto/MuotoMono-Bold.woff2',
    as: 'font' as const,
    type: 'font/woff2',
    crossorigin: 'anonymous' as const,
  },
];

export default defineConfig({
  title: 'Nava Docs',
  titleTemplate: '%s · Nava Docs',
  description: 'Documentation for Nava Guardian and Nava Gateway.',
  baseUrl: resolveDocsBaseUrl(process.env),
  ogImageUrl: `${siteUrl}/api/og?title=%title&description=%description`,
  basePath: '/',
  outDir: 'build',
  renderStrategy: 'partial-static',
  checkDeadlinks: true,
  accentColor: '#FE0600',
  colorScheme: 'light dark',
  iconUrl: '/img/favicon.ico',
  head: {
    link: fontPreloads,
    script:
      process.env.NODE_ENV === 'production'
        ? undefined
        : [{ innerHTML: preloadCompatibilityScript }],
  },
  logoUrl: {
    light: '/img/nava-lockup-light.svg',
    dark: '/img/nava-lockup.svg',
  },
  markdown: {
    recmaPlugins: [recmaNormalizeWindowsMdxWrapperImports(mdxWrapperPath)],
  },
  changelog: docsChangelog,
  feedback,
  ai,
  mcp: {
    enabled: true,
    sources: [],
  },
  redirects: [
    { source: '/guardian/validation-api', destination: '/api-reference/guardian', status: 301 },
    { source: '/legacy/overview', destination: '/', status: 301 },
    { source: '/introduction/execution-escrow', destination: '/guardian/execution-ownership', status: 301 },
    { source: '/introduction/navachain', destination: '/introduction/architecture-overview', status: 301 },
    { source: '/network/:path*', destination: '/introduction/architecture-overview', status: 301 },
    { source: '/guides/quickstart', destination: '/guardian/developers/overview', status: 301 },
    { source: '/guides/sdk-integration', destination: '/guardian/developers/overview', status: 301 },
    { source: '/guides/authentication', destination: '/api-reference/guardian#authentication', status: 301 },
    { source: '/guides/mcp-server/:path*', destination: '/guides/nava-claw', status: 301 },
    { source: '/api-reference/transactions', destination: '/api/guardian', status: 301 },
    { source: '/api-reference/authentication', destination: '/api-reference/guardian#authentication', status: 301 },
    { source: '/api-reference/account-management', destination: '/operators/register-and-connect', status: 301 },
    { source: '/guardian/operators/overview', destination: '/operators', status: 301 },
    { source: '/guardian/operators/register-an-agent', destination: '/operators/register-and-connect', status: 301 },
    { source: '/guardian/operators/configure-policies', destination: '/operators/configure-and-review', status: 301 },
    { source: '/guardian/operators/review-verdicts', destination: '/operators/investigate-verdicts', status: 301 },
    { source: '/guardian/operators/troubleshooting', destination: '/operators/troubleshooting', status: 301 },
    { source: '/api-reference/environment-variables', destination: '/guides/nava-claw', status: 301 },
    { source: '/api-reference/overview', destination: '/api/guardian', status: 301 },
  ],
  openapi: [
    {
      spec: './openapi/guardian.yaml',
      path: '/api/guardian',
      sidebar: {
        top: [
          { text: 'Guardian concepts', link: '/api-reference/guardian' },
          { text: 'Integration guide', link: '/guardian/developers/overview' },
        ],
      },
    },
    {
      spec: './openapi/gateway.yaml',
      path: '/api/gateway',
      sidebar: {
        top: [
          { text: 'Gateway concepts', link: '/api-reference/gateway' },
          { text: 'Integration guide', link: '/gateway/developers/overview' },
        ],
      },
    },
  ],
  socials: [
    { icon: 'github', link: 'https://github.com/navalabs-dev' },
    { icon: 'x', link: 'https://x.com/navaai' },
  ],
  editLink: {
    link: 'https://github.com/navalabs-dev/docs/edit/main/src/pages/:path',
  },
  topNav,
  sidebar,
});
