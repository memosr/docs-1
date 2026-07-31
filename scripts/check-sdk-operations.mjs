/**
 * Docs-side tripwire for the Nava SDK operation tables.
 *
 * WHAT THIS IS: a consistency check between two hand-maintained things in this
 * repository — the operation tables rendered on /sdk/cli and /sdk/mcp, and the
 * fixture at scripts/sdk-operations.fixture.json.
 *
 * WHAT THIS IS NOT: a gate. This script is NOT a source of truth. The docs repo
 * is a separate repository with no dependency on the SDK, so it cannot import
 * the ProtocolSurface descriptors that actually define the shipping surface.
 * Nothing here is derived from code. Two hand-maintained lists agreeing with
 * each other proves only that a page edit did not silently drop or rename an
 * operation.
 *
 * WHAT KEEPS THE FIXTURE HONEST: the executable contract test in the SDK repo,
 *
 *   sdk/packages/sdk/tests/unit/contract/shipping-interface.test.ts
 *
 * which records the registered MCP tool names from a real createMCPServer run
 * and the dispatchable CLI commands from the real createCliModule factories,
 * and asserts Polymarket has neither a dispatch route nor an adapter import.
 * That test is the gate. This tripwire only fires when the pages and the
 * fixture drift apart; when the SDK surface itself changes, that test goes red
 * first and both this fixture and the pages must be updated to match it.
 */

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);

const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_DELIMITER = /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/;

function splitCells(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

/**
 * Parse every GitHub-flavoured Markdown table out of an MDX source.
 *
 * @param {string} source
 * @returns {{ headers: string[], rows: string[][] }[]}
 */
export function parseMarkdownTables(source) {
  const lines = source.split(/\r?\n/);
  const tables = [];

  for (let index = 0; index < lines.length; index += 1) {
    if (!TABLE_ROW.test(lines[index])) continue;
    if (!TABLE_DELIMITER.test(lines[index + 1] ?? '')) continue;

    const headers = splitCells(lines[index]);
    const rows = [];
    let cursor = index + 2;

    while (cursor < lines.length && TABLE_ROW.test(lines[cursor]) && !TABLE_DELIMITER.test(lines[cursor])) {
      rows.push(splitCells(lines[cursor]));
      cursor += 1;
    }

    tables.push({ headers, rows });
    index = cursor - 1;
  }

  return tables;
}

/**
 * Collect the first inline-code token of every cell under the named column.
 *
 * @param {string} source
 * @param {string} header exact column heading, e.g. 'MCP tool'
 * @returns {string[]}
 */
export function operationTokens(source, header) {
  const tokens = [];

  for (const table of parseMarkdownTables(source)) {
    const column = table.headers.indexOf(header);
    if (column === -1) continue;

    for (const row of table.rows) {
      const code = /`([^`]+)`/.exec(row[column] ?? '');
      if (code) tokens.push(code[1]);
    }
  }

  return tokens;
}

function compare(label, actual, expected) {
  const findings = [];
  const actualSet = new Set(actual);
  const expectedSet = new Set(expected);

  for (const name of expected) {
    if (!actualSet.has(name)) findings.push(`${label}: missing from the page: ${name}`);
  }
  for (const name of actualSet) {
    if (!expectedSet.has(name)) findings.push(`${label}: not in the fixture: ${name}`);
  }
  if (actual.length !== actualSet.size) {
    const seen = new Set();
    for (const name of actual) {
      if (seen.has(name)) findings.push(`${label}: listed more than once: ${name}`);
      seen.add(name);
    }
  }
  if (actualSet.size !== expectedSet.size && findings.length === 0) {
    findings.push(`${label}: expected ${expectedSet.size} entries, found ${actualSet.size}`);
  }

  return findings;
}

/**
 * @returns {Promise<string[]>} human-readable findings; empty means the tripwire is quiet
 */
export async function checkSdkOperations() {
  const [fixtureSource, cliPage, mcpPage] = await Promise.all([
    readFile(new URL('scripts/sdk-operations.fixture.json', root), 'utf8'),
    readFile(new URL('src/pages/sdk/cli.mdx', root), 'utf8'),
    readFile(new URL('src/pages/sdk/mcp.mdx', root), 'utf8'),
  ]);

  const fixture = JSON.parse(fixtureSource);
  const findings = [
    ...compare('src/pages/sdk/cli.mdx (Command column)', operationTokens(cliPage, 'Command'), fixture.cliCommands),
    ...compare('src/pages/sdk/mcp.mdx (MCP tool column)', operationTokens(mcpPage, 'MCP tool'), fixture.mcpTools),
  ];

  if (fixture.mcpTools.length !== 18 || fixture.cliCommands.length !== 18) {
    findings.push(
      'scripts/sdk-operations.fixture.json: the shipping surface is 18 MCP tools and 18 CLI'
      + ` commands; the fixture has ${fixture.mcpTools.length} and ${fixture.cliCommands.length}.`
      + ' Re-derive both from the SDK contract test before changing this number.',
    );
  }

  for (const [label, source] of [['src/pages/sdk/cli.mdx', cliPage], ['src/pages/sdk/mcp.mdx', mcpPage]]) {
    for (const token of fixture.forbiddenTokens) {
      if (source.toLowerCase().includes(token.toLowerCase())) {
        findings.push(`${label}: documents a token that does not ship: ${token}`);
      }
    }
  }

  return findings;
}

async function main() {
  const findings = await checkSdkOperations();

  for (const finding of findings) console.error(finding);

  if (findings.length > 0) process.exitCode = 1;
  else console.log('Nava SDK operation tables match the 18-operation fixture.');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
