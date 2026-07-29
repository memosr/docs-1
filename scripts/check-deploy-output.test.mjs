import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

import { compareDeployableRoutes } from './deploy-output.mjs';

async function write(path, contents = '') {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}

test('allows only known Waku auxiliary HTML outputs', async (context) => {
  const fixture = await mkdtemp(join(tmpdir(), 'nava-deploy-output-'));
  context.after(() => rm(fixture, { recursive: true, force: true }));
  const pages = join(fixture, 'src', 'pages');
  const publicBuild = join(fixture, 'build', 'public');

  await write(join(pages, 'index.mdx'), '# Home');
  await write(join(pages, 'guides', 'setup.mdx'), '# Setup');
  await write(join(pages, '_mdx-wrapper.tsx'), 'export default function Wrapper() {}');
  await write(join(publicBuild, 'index.html'));
  await write(join(publicBuild, 'guides', 'setup', 'index.html'));
  await write(join(publicBuild, '404.html'));
  await write(join(publicBuild, '_root.d', 'index.html'));
  await write(join(publicBuild, '404.d', 'index.html'));

  assert.deepEqual(
    compareDeployableRoutes(pathToFileURL(`${pages}/`), pathToFileURL(`${publicBuild}/`)),
    { missing: [], unexpected: [] },
  );
});

test('reports non-route HTML and unknown .d output instead of bypassing validation', async (context) => {
  const fixture = await mkdtemp(join(tmpdir(), 'nava-deploy-output-'));
  context.after(() => rm(fixture, { recursive: true, force: true }));
  const pages = join(fixture, 'src', 'pages');
  const publicBuild = join(fixture, 'build', 'public');

  await write(join(pages, 'index.mdx'), '# Home');
  await write(join(publicBuild, 'index.html'));
  await write(join(publicBuild, 'foo.html'));
  await write(join(publicBuild, 'unexpected.d', 'index.html'));

  assert.deepEqual(
    compareDeployableRoutes(pathToFileURL(`${pages}/`), pathToFileURL(`${publicBuild}/`)),
    { missing: [], unexpected: ['/foo.html', '/unexpected.d'] },
  );
});

test('reports unintended deployable page HTML', async (context) => {
  const fixture = await mkdtemp(join(tmpdir(), 'nava-deploy-output-'));
  context.after(() => rm(fixture, { recursive: true, force: true }));
  const pages = join(fixture, 'src', 'pages');
  const publicBuild = join(fixture, 'build', 'public');

  await write(join(pages, 'index.mdx'), '# Home');
  await write(join(publicBuild, 'index.html'));
  await write(join(publicBuild, 'unexpected', 'index.html'));

  assert.deepEqual(
    compareDeployableRoutes(pathToFileURL(`${pages}/`), pathToFileURL(`${publicBuild}/`)),
    { missing: [], unexpected: ['/unexpected'] },
  );
});

test('allows generated API routes only beneath explicitly configured prefixes', async (context) => {
  const fixture = await mkdtemp(join(tmpdir(), 'nava-deploy-output-'));
  context.after(() => rm(fixture, { recursive: true, force: true }));
  const pages = join(fixture, 'src', 'pages');
  const publicBuild = join(fixture, 'build', 'public');

  await write(join(pages, 'index.mdx'), '# Home');
  await write(join(publicBuild, 'index.html'));
  await write(join(publicBuild, 'api', 'guardian', 'index.html'));
  await write(join(publicBuild, 'api', 'guardian', 'transactions', 'index.html'));
  await write(join(publicBuild, 'api', 'gateway', 'index.html'));
  await write(join(publicBuild, 'api', 'internal', 'index.html'));

  assert.deepEqual(
    compareDeployableRoutes(
      pathToFileURL(`${pages}/`),
      pathToFileURL(`${publicBuild}/`),
      { allowedPrefixes: ['/api/guardian', '/api/gateway'] },
    ),
    { missing: [], unexpected: ['/api/internal'] },
  );
});
