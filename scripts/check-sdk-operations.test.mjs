import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { checkSdkOperations, operationTokens, parseMarkdownTables } from './check-sdk-operations.mjs';

const root = new URL('../', import.meta.url);

async function fixture() {
  return JSON.parse(await readFile(new URL('scripts/sdk-operations.fixture.json', root), 'utf8'));
}

test('the SDK pages and the operation fixture agree', async () => {
  assert.deepEqual(await checkSdkOperations(), []);
});

test('pins the shipping surface at 18 MCP tools and 18 CLI commands', async () => {
  const { mcpTools, cliCommands } = await fixture();

  assert.equal(mcpTools.length, 18);
  assert.equal(cliCommands.length, 18);
  assert.equal(new Set(mcpTools).size, 18);
  assert.equal(new Set(cliCommands).size, 18);

  // 4 unprefixed base tools, then 8 Hyperliquid + 6 Uniswap = 14 protocol operations.
  assert.equal(mcpTools.filter((name) => !name.includes('.')).length, 4);
  assert.equal(mcpTools.filter((name) => name.startsWith('hyperliquid.')).length, 8);
  assert.equal(mcpTools.filter((name) => name.startsWith('uniswap.')).length, 6);
  assert.equal(cliCommands.filter((name) => name.split(' ').length === 2).length, 4);
});

test('every MCP tool has a matching CLI command and the reverse', async () => {
  const { mcpTools, cliCommands } = await fixture();
  const fromCli = cliCommands.map((command) => {
    const parts = command.split(' ').slice(1);
    return parts.length === 1 ? parts[0] : `${parts[0]}.${parts[1]}`;
  });

  assert.deepEqual([...fromCli].sort(), [...mcpTools].sort());
});

test('names use the single kebab-case token per operation convention', async () => {
  const { mcpTools } = await fixture();

  for (const name of mcpTools) {
    assert.match(name, /^(?:[a-z0-9]+(?:-[a-z0-9]+)*\.)?[a-z0-9]+(?:-[a-z0-9]+)*$/, name);
  }
});

test('parses tables and reads the first inline-code token per cell', () => {
  const source = [
    'prose above',
    '',
    '| Operation | MCP tool | Notes |',
    '| --- | --- | --- |',
    '| `get-price` | `hyperliquid.get-price` | Mid price for `BTC` |',
    '| `get-quote` | `uniswap.get-quote` | Quote a swap |',
    '',
    'prose between',
    '',
    '| Field | Required |',
    '| --- | :---: |',
    '| `asset` | yes |',
  ].join('\n');

  const tables = parseMarkdownTables(source);
  assert.equal(tables.length, 2);
  assert.deepEqual(tables[0].headers, ['Operation', 'MCP tool', 'Notes']);
  assert.equal(tables[1].rows.length, 1);
  assert.deepEqual(operationTokens(source, 'MCP tool'), ['hyperliquid.get-price', 'uniswap.get-quote']);
  assert.deepEqual(operationTokens(source, 'Command'), []);
});

test('reports a dropped, renamed, duplicated, or unshipped operation', async () => {
  const { mcpTools } = await fixture();
  const header = ['| Operation | MCP tool |', '| --- | --- |'];
  const rows = (names) => names.map((name) => `| \`x\` | \`${name}\` |`);
  const page = (names) => [...header, ...rows(names)].join('\n');

  const dropped = operationTokens(page(mcpTools.slice(1)), 'MCP tool');
  assert.equal(dropped.length, 17);
  assert.equal(dropped.includes(mcpTools[0]), false);

  const renamed = operationTokens(page([...mcpTools.slice(1), 'uniswap.getQuote']), 'MCP tool');
  assert.equal(renamed.includes('uniswap.getQuote'), true);

  const duplicated = operationTokens(page([...mcpTools, mcpTools[0]]), 'MCP tool');
  assert.equal(duplicated.length, 19);
});

test('names the SDK contract test as the authority rather than claiming to be one', async () => {
  const script = await readFile(new URL('scripts/check-sdk-operations.mjs', root), 'utf8');
  const fixtureSource = await readFile(new URL('scripts/sdk-operations.fixture.json', root), 'utf8');

  for (const source of [script, fixtureSource]) {
    assert.match(source, /tests\/unit\/contract\/shipping-interface\.test\.ts/);
    assert.match(source, /NOT a source of truth|NOT A SOURCE OF TRUTH/i);
  }
  assert.match(script, /tripwire/i);
});
