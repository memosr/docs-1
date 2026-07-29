import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);

async function read(path) {
  return readFile(new URL(path, root), 'utf8');
}

test('mounts separate interactive OpenAPI references for Nava Guardian and Nava Gateway', async () => {
  const [config, navigation, guardian, gateway] = await Promise.all([
    read('vocs.config.ts'),
    read('src/navigation.ts'),
    read('openapi/guardian.yaml'),
    read('openapi/gateway.yaml'),
  ]);

  assert.match(
    config,
    /import\s*{\s*docsSiteUrl,\s*resolveDocsBaseUrl\s*}\s*from\s*['"]\.\/scripts\/site-url\.mjs['"]/,
  );
  assert.match(config, /const siteUrl = docsSiteUrl/);
  assert.match(config, /baseUrl:\s*resolveDocsBaseUrl\(process\.env\)/);
  assert.match(config, /titleTemplate:/);
  assert.match(config, /openapi:\s*\[/);
  assert.match(config, /spec:\s*'\.\/openapi\/guardian\.yaml'/);
  assert.match(config, /path:\s*'\/api\/guardian'/);
  assert.match(config, /spec:\s*'\.\/openapi\/gateway\.yaml'/);
  assert.match(config, /path:\s*'\/api\/gateway'/);
  assert.match(navigation, /\/api\/guardian/);
  assert.match(navigation, /\/api\/gateway/);

  for (const source of [guardian, gateway]) {
    assert.match(source, /^openapi:\s*3\.1\.0/m);
    assert.match(source, /Developer Preview/);
    assert.doesNotMatch(source, /(release candidate|feature branch|tim\/stateless)/i);
  }

  assert.match(guardian, /operationId:\s*submitGuardianAction/);
  assert.match(guardian, /operationId:\s*getGuardianApprovalStatus/);
  assert.match(guardian, /name:\s*x-api-key/);
  assert.doesNotMatch(guardian, /(example|default):\s*[^\n]*(api[_-]?key|secret|bearer)/i);

  for (const operation of [
    'verifyPayment',
    'settlePayment',
    'quoteVerification',
    'getGatewayHealth',
  ]) {
    assert.match(gateway, new RegExp(`operationId:\\s*${operation}`));
  }
});

test('configures Netlify for the static shell and Vocs server routes', async () => {
  const [netlify, gitignore] = await Promise.all([
    read('netlify.toml'),
    read('.gitignore'),
  ]);

  assert.match(netlify, /command\s*=\s*"pnpm build"/);
  assert.match(netlify, /publish\s*=\s*"build\/public"/);
  assert.match(netlify, /directory\s*=\s*"netlify-functions"/);
  assert.match(
    netlify,
    /included_files\s*=\s*\["private\/\*\*",\s*"build\/server\/\*\*",\s*"build\/server\/vocs\.config\.js"\]/,
  );
  assert.doesNotMatch(netlify, /functions\s*=\s*"build\/server"/);
  assert.match(netlify, /NETLIFY\s*=\s*"1"/);
  assert.match(netlify, /for\s*=\s*"\/api\/og"[\s\S]*Cache-Control\s*=\s*"public,/);
  assert.match(netlify, /for\s*=\s*"\/api\/mcp\*"[\s\S]*Cache-Control\s*=\s*"no-store"/);
  assert.match(gitignore, /^\.netlify\/$/m);
  assert.match(gitignore, /^netlify-functions\/$/m);
});

test('preserves removed public paths with direct redirects', async () => {
  const config = await read('vocs.config.ts');

  assert.match(config, /redirects:\s*\[/);
  assert.match(config, /source:\s*'\/guardian\/validation-api'/);
  assert.match(config, /source:\s*'\/legacy\/overview'/);
  assert.match(config, /source:\s*'\/network\/:path\*'/);
});

test('renders tested executable examples through named physical snippet regions', async () => {
  const [
    guardianExample,
    facilitatorExample,
    fastifyExample,
    submitGuide,
    verdictGuide,
    facilitatorGuide,
    resourceGuide,
  ] = await Promise.all([
    read('examples/guardian-node/index.mjs'),
    read('examples/gateway-facilitator/verify.mjs'),
    read('examples/gateway-fastify/server.mjs'),
    read('src/pages/guardian/developers/submit-an-action.mdx'),
    read('src/pages/guardian/developers/handle-verdicts.mdx'),
    read('src/pages/gateway/developers/integrate-a-facilitator.mdx'),
    read('src/pages/gateway/developers/protect-a-resource-server.mdx'),
  ]);

  assert.match(guardianExample, /#region guardian-submit/);
  assert.match(guardianExample, /#region guardian-poll/);
  assert.match(facilitatorExample, /#region gateway-wrap/);
  assert.match(fastifyExample, /#region gateway-fastify/);
  assert.match(submitGuide, /\[!include .*guardian-node\/index\.mjs:guardian-submit\]/);
  assert.match(verdictGuide, /\[!include .*guardian-node\/index\.mjs:guardian-poll\]/);
  assert.match(facilitatorGuide, /\[!include .*gateway-facilitator\/verify\.mjs:gateway-wrap\]/);
  assert.match(resourceGuide, /\[!include .*gateway-fastify\/server\.mjs:gateway-fastify\]/);

  for (const source of [guardianExample, facilitatorExample, fastifyExample]) {
    assert.doesNotMatch(source, /outflow_24h|protocol_exposure/);
  }
  assert.doesNotMatch(guardianExample, /\['fresh', 'cached', 'unavailable'\]/);
  assert.doesNotMatch(guardianExample, /body\.(?:user|orion)/);
});

test('uses Vocs prompts and rich code presentation for developer workflows', async () => {
  const [guardian, gateway, claw, submit] = await Promise.all([
    read('src/pages/guardian/developers/overview.mdx'),
    read('src/pages/gateway/developers/overview.mdx'),
    read('src/pages/guides/nava-claw.mdx'),
    read('src/pages/guardian/developers/submit-an-action.mdx'),
  ]);

  for (const page of [guardian, gateway, claw]) {
    assert.match(page, /Prompt/);
    assert.match(page, /<Prompt\s+value=/);
  }
  assert.match(claw, /:::file-tree/);
  assert.match(claw, /:::terminal/);
  assert.match(claw, /EXECUTION_MODE=dry-run/);
  assert.match(claw, /direct execution is an explicit opt-in/i);
  assert.match(claw, /verdict-only and advisory/i);
  assert.match(submit, /:::code-group/);
  assert.match(submit, /```ts[^\n]*twoslash/);
});

test('uses the branded Vocs homepage, changelog, layout slots, and dynamic social cards', async () => {
  const [home, styles, config, navigation, changelogPage, changelogSource, slots, og] = await Promise.all([
    read('src/pages/index.mdx'),
    read('src/styles.css'),
    read('vocs.config.ts'),
    read('src/navigation.ts'),
    read('src/pages/changelog.mdx'),
    read('src/changelog.ts'),
    read('src/components/DocsFooter.tsx'),
    read('src/pages/_api/api/og.tsx'),
  ]);

  assert.match(home, /layout:\s*minimal/);
  assert.match(home, /import\s*{\s*BrandMotion\s*}\s*from/);
  assert.match(home, /className="docs-home__hero"/);
  assert.match(home, /className="docs-home__product-grid"/);
  assert.match(home, /href="\/guardian\/execution-ownership"/);
  assert.match(
    home,
    /className="docs-home__product-mark"[\s\S]*?src="\/img\/nava-logomark\.svg"/,
  );
  assert.doesNotMatch(home, /guardian-icon\.svg/);
  assert.match(
    styles,
    /\.docs-home__product-mark\s*{[\s\S]*?background:\s*transparent;[\s\S]*?}/,
  );
  for (const fontFile of [
    'Muoto-Regular.woff2',
    'Muoto-Bold.woff2',
    'MuotoMono-Regular.woff2',
    'MuotoMono-Bold.woff2',
  ]) {
    assert.match(config, new RegExp(`href:\\s*'/fonts/muoto/${fontFile}'`));
  }
  assert.match(config, /as:\s*'font'/);
  assert.match(config, /type:\s*'font\/woff2'/);
  assert.match(config, /changelog:\s*docsChangelog/);
  assert.match(config, /ogImageUrl:\s*`\$\{siteUrl\}\/api\/og\?/);
  assert.match(changelogSource, /Changelog\.from/);
  assert.match(changelogPage, /Interactive Developer Preview documentation/);
  assert.match(navigation, /\/changelog/);
  assert.match(slots, /export function Footer/);
  assert.match(slots, /export function OutlineFooter/);
  assert.match(og, /Handler\.og/);
});

test('exposes docs-only MCP and opt-in server-side feedback and AI retrieval', async () => {
  const [config, envExample, readme] = await Promise.all([
    read('vocs.config.ts'),
    read('.env.example'),
    read('README.md'),
  ]);

  assert.match(config, /mcp:\s*\{/);
  assert.match(config, /renderStrategy:\s*'partial-static'/);
  assert.match(config, /enabled:\s*true/);
  assert.match(config, /sources:\s*\[\]/);
  assert.match(config, /Feedback\.slack/);
  assert.match(config, /Retriever\.local/);
  assert.match(config, /Embedding\.openai/);
  assert.match(config, /DOCS_ENABLE_AI_SEARCH/);
  assert.match(envExample, /^SLACK_FEEDBACK_WEBHOOK=$/m);
  assert.match(envExample, /^OPENAI_API_KEY=$/m);
  assert.match(envExample, /^DOCS_ENABLE_AI_SEARCH=false$/m);
  assert.match(readme, /\/api\/mcp/);
  assert.match(readme, /docs-only/i);
  assert.match(readme, /server-side/i);
});
