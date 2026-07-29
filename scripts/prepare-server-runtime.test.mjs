import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import * as deploymentHtmlPreparation from './prepare-deploy-html.mjs';
import * as deploymentPreparation from './prepare-server-runtime.mjs';

const { prepareServerRuntime } = deploymentPreparation;

test('removes the inert Vocs logger without changing server code around it', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'nava-vocs-runtime-'));
  const assets = path.join(root, 'assets');
  const search = path.join(assets, 'search-example.js');
  const config = path.join(assets, 'config-example.js');

  await mkdir(assets, { recursive: true });
  await writeFile(
    search,
    [
      'import { createLogger } from "vite";',
      'const before = true;',
      'createLogger(void 0, {',
      '  allowClearScreen: false,',
      '  prefix: "[vocs]"',
      '});',
      'const after = true;',
      '',
    ].join('\n'),
  );
  await writeFile(
    config,
    [
      'const resolved = await import(',
      '  path.resolve(import.meta.dirname, "../vocs.config.js")',
      ');',
      '',
    ].join('\n'),
  );

  try {
    const result = await prepareServerRuntime(root);
    const output = await readFile(search, 'utf8');
    const configOutput = await readFile(config, 'utf8');

    assert.deepEqual(result, { patchedFiles: 2 });
    assert.doesNotMatch(output, /from ["']vite["']/);
    assert.doesNotMatch(output, /createLogger/);
    assert.match(output, /const before = true;/);
    assert.match(output, /const after = true;/);
    assert.doesNotMatch(configOutput, /import\.meta\.dirname/);
    assert.match(
      configOutput,
      /path\.resolve\(process\.cwd\(\), "build\/server\/vocs\.config\.js"\)/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('is safe to run again after the generated bundle is clean', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'nava-vocs-runtime-'));
  const assets = path.join(root, 'assets');
  const search = path.join(assets, 'search-example.js');

  await mkdir(assets, { recursive: true });
  await writeFile(search, 'export const search = true;\n');

  try {
    const result = await prepareServerRuntime(root);
    assert.deepEqual(result, { patchedFiles: 0 });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('normalizes invalid CSS preload hints in static deploy HTML', async () => {
  assert.equal(
    typeof deploymentHtmlPreparation.prepareDeployHtml,
    'function',
    'expected a static deploy HTML preparation step',
  );

  const publicDirectory = await mkdtemp(path.join(tmpdir(), 'nava-vocs-public-'));
  const nestedDirectory = path.join(publicDirectory, 'guardian', 'overview');
  const rootHtml = path.join(publicDirectory, 'index.html');
  const nestedHtml = path.join(nestedDirectory, 'index.html');

  await mkdir(nestedDirectory, { recursive: true });
  await writeFile(
    rootHtml,
    [
      '<link rel="preload" href="/vocs.css" as="stylesheet">',
      '<link rel="preload" href="/logo.svg" as="image">',
    ].join(''),
  );
  await writeFile(
    nestedHtml,
    String.raw`:HL[\"/hydrated.css\",\"stylesheet\"]`,
  );

  try {
    const firstResult = await deploymentHtmlPreparation.prepareDeployHtml(publicDirectory);
    const rootOutput = await readFile(rootHtml, 'utf8');
    const nestedOutput = await readFile(nestedHtml, 'utf8');

    assert.deepEqual(firstResult, { patchedHtmlFiles: 2 });
    assert.match(rootOutput, /as="style"/);
    assert.doesNotMatch(rootOutput, /as="stylesheet"/);
    assert.match(rootOutput, /as="image"/);
    assert.equal(
      nestedOutput,
      String.raw`:HL[\"/hydrated.css\",\"style\"]`,
    );
    assert.deepEqual(
      await deploymentHtmlPreparation.prepareDeployHtml(publicDirectory),
      { patchedHtmlFiles: 0 },
    );
  } finally {
    await rm(publicDirectory, { recursive: true, force: true });
  }
});

test('the production build prepares the generated server runtime', async () => {
  const packageJson = JSON.parse(
    await readFile(new URL('../package.json', import.meta.url), 'utf8'),
  );

  assert.match(packageJson.scripts.build, /prepare:server-runtime/);
  assert.match(packageJson.scripts.build, /prepare:deploy-html/);
});
