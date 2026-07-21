import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

import { scanFiles } from './check-doc-claims.mjs';

const fixtureRoot = await mkdtemp(join(tmpdir(), 'nava-doc-claims-'));

after(async () => {
  await rm(fixtureRoot, { recursive: true, force: true });
});

async function writeFixture(relativePath, contents) {
  const file = join(fixtureRoot, relativePath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, contents, 'utf8');
  return file;
}

test('reports forbidden current-state claims with their file and line', async () => {
  const file = await writeFixture('guardian.md', '# Guardian\nGraph-of-Thought evaluates this action.\n');

  const findings = await scanFiles([file]);

  assert.deepEqual(findings, [{
    file,
    line: 2,
    message: 'Graph-of-Thought is not a current Guardian claim',
  }]);
});

test('allows an explicit no-LLM approval-path statement', async () => {
  const file = await writeFixture('no-llm.md', 'There is no LLM in the live approval path.\n');

  assert.deepEqual(await scanFiles([file]), []);
});

test('reports NavaChain claims that persist or finalize Guardian verdicts', async () => {
  const file = await writeFixture(
    'navachain-verdicts.md',
    [
      'NavaChain records and finalizes all Guardian verification decisions.',
      'The Guardian reads proposals from NavaChain, evaluates them, and writes verdicts back.',
      'Guardian posts graph results on NavaChain.',
      'Guardian stores verdicts on NavaChain.',
      'Guardian persists verification decisions on NavaChain.',
      'Guardian publishes check results to NavaChain.',
      '',
    ].join('\n'),
  );

  const findings = await scanFiles([file]);

  assert.deepEqual(findings, [
    {
      file,
      line: 1,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
    {
      file,
      line: 2,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
    {
      file,
      line: 3,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
    {
      file,
      line: 4,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
    {
      file,
      line: 5,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
    {
      file,
      line: 6,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
  ]);
});

test('reports immutable audit-trail and ledger claims', async () => {
  const file = await writeFixture(
    'immutable-records.md',
    '- Immutable audit trail\n- An immutable ledger of all proposals, verifications, and outcomes\n',
  );

  const findings = await scanFiles([file]);

  assert.deepEqual(findings, [
    {
      file,
      line: 1,
      message: 'Current Guardian records are not an immutable audit trail or ledger',
    },
    {
      file,
      line: 2,
      message: 'Current Guardian records are not an immutable audit trail or ledger',
    },
  ]);
});

test('reports automatic execution attributed to NavaChain or approval', async () => {
  const file = await writeFixture(
    'automatic-execution.md',
    [
      'On approval, NavaChain triggers execution against the target protocol.',
      'APPROVED: Transaction approved and executed (or will execute automatically).',
      'NavaChain executes approved Guardian transactions.',
      'After approval, Guardian triggers transaction execution.',
      'After approval, escrow automatically executes the transaction.',
      '',
    ].join('\n'),
  );

  const findings = await scanFiles([file]);

  assert.deepEqual(findings, [
    {
      file,
      line: 1,
      message: 'NavaChain does not trigger execution for the current Guardian flow',
    },
    {
      file,
      line: 2,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 3,
      message: 'NavaChain does not trigger execution for the current Guardian flow',
    },
    {
      file,
      line: 4,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 5,
      message: 'Guardian approval does not automatically execute a transaction',
    },
  ]);
});

test('allows builder-owned automatic execution after approval', async () => {
  const file = await writeFixture(
    'builder-execution.md',
    [
      'After approval, the integrating builder automatically executes the transaction.',
      'After approval, the integrator automatically executes the transaction.',
      'After approval, the transaction is automatically executed by the integrator.',
      'After approval, the integrating builder may automatically execute the transaction.',
      'After approval, the integrator can automatically execute the transaction.',
      'After approval, the transaction may be automatically executed by the builder.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), []);
});

test('allows passive modal builder-owned execution', async () => {
  const file = await writeFixture(
    'passive-modal-builder-execution.md',
    [
      'The transaction will automatically be executed by the builder.',
      'After approval, the transaction will automatically be executed by the builder.',
      'After approval, the transaction will automatically be executed by the builder, not Guardian.',
      'After approval, the transaction will automatically be executed by the builder, while Guardian only returns the verdict.',
      'The transaction is executed by the builder with Guardian approval.',
      'The transaction is automatically executed by the builder with Guardian approval.',
      'After approval, the transaction is automatically executed by the builder with the Guardian verdict.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), []);
});

test('reports prohibited executors despite builder or integrator wording', async () => {
  const file = await writeFixture(
    'mixed-execution-ownership.md',
    [
      'After approval, the builder says Guardian automatically executes the transaction.',
      'After approval, the integrator configures escrow to automatically execute the transaction.',
      'After approval, the builder automatically executes the transaction and Guardian automatically executes the action.',
      'After approval, the integrator automatically executes the transaction and escrow automatically executes settlement.',
      'After approval, the integrator automatically executes the transaction and the escrow contract automatically executes settlement.',
      'After approval, the builder automatically executes the transaction and Guardian itself automatically executes the action.',
      'After approval, the transaction will automatically be executed by the builder and the escrow contract.',
      'After approval, the transaction will automatically be executed by the builder and Guardian.',
      'After approval, the transaction is automatically executed by the builder with Guardian.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), [
    {
      file,
      line: 1,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 2,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 3,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 4,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 5,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 6,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 7,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 8,
      message: 'Guardian approval does not automatically execute a transaction',
    },
    {
      file,
      line: 9,
      message: 'Guardian approval does not automatically execute a transaction',
    },
  ]);
});

test('reports Orion credentials branded as Guardian approval operations', async () => {
  const file = await writeFixture(
    'orion-credentials.md',
    [
      'ORION keys: Guardian approval operations.',
      'ORION keys: Guardian approval operations; legacy Orion approval operations — not Guardian.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), [
    {
      file,
      line: 1,
      message: 'ORION credentials must not be branded as Guardian approval operations',
    },
    {
      file,
      line: 2,
      message: 'ORION credentials must not be branded as Guardian approval operations',
    },
  ]);
});

test('allows an explicit legacy Orion credentials boundary', async () => {
  const file = await writeFixture(
    'legacy-orion-credentials.md',
    [
      'ORION keys: legacy Orion approval operations — not Guardian.',
      'ORION keys: legacy approval operations for Orion — not Guardian.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), []);
});

test('allows explicit negatives for NavaChain persistence and automatic execution', async () => {
  const file = await writeFixture(
    'negative-chain-claims.md',
    [
      'Guardian does not record verdicts on NavaChain.',
      'No Guardian verdicts are recorded on NavaChain.',
      'Guardian does not post graph results on NavaChain.',
      'NavaChain does not trigger execution for approved actions.',
      'An approved Guardian action does not execute automatically.',
      'Current Guardian records are not an immutable ledger.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), []);
});

test('does not let unrelated negations mask prohibited claims', async () => {
  const file = await writeFixture(
    'mixed-claims.md',
    [
      'NavaChain records Guardian verdicts, but does not record user prompts.',
      'NavaChain triggers execution, but rejected actions do not execute automatically.',
      '',
    ].join('\n'),
  );

  assert.deepEqual(await scanFiles([file]), [
    {
      file,
      line: 1,
      message: 'Guardian verdicts are not persisted or finalized on NavaChain',
    },
    {
      file,
      line: 2,
      message: 'NavaChain does not trigger execution for the current Guardian flow',
    },
  ]);
});

test('allows an unrelated immutable-ledger statement', async () => {
  const file = await writeFixture('unrelated-ledger.md', 'Bitcoin provides an immutable ledger.\n');

  assert.deepEqual(await scanFiles([file]), []);
});

test('requires Developer Preview in every gateway path', async () => {
  const file = await writeFixture('gateway/developers/overview.md', '# Gateway\n');

  const findings = await scanFiles([file]);

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, file);
  assert.equal(findings[0].line, 1);
  assert.equal(findings[0].message, 'Gateway documentation must include the exact label "Developer Preview"');
});

test('requires Developer Preview in every Guardian path', async () => {
  const file = await writeFixture('guardian/developers/overview.md', '# Nava Guardian\n');

  const findings = await scanFiles([file]);

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, file);
  assert.equal(findings[0].line, 1);
  assert.equal(findings[0].message, 'Nava Guardian documentation must include the exact label "Developer Preview"');
});

test('requires Developer Preview on the NavaClaw page', async () => {
  const file = await writeFixture('guides/nava-claw.md', '# NavaClaw\n');

  const findings = await scanFiles([file]);

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, file);
  assert.equal(findings[0].line, 1);
  assert.equal(findings[0].message, 'NavaClaw documentation must include the exact label "Developer Preview"');
});

test('rejects Gateway operator documentation', async () => {
  const file = await writeFixture('gateway/operators/runbook.md', '# Runbook\n\nDeveloper Preview\n');

  const findings = await scanFiles([file]);

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, file);
  assert.equal(findings[0].line, 1);
  assert.equal(findings[0].message, 'Gateway operator documentation is prohibited');
});

test('requires a verdict-only or advisory label in the Guardian overview', async () => {
  const file = await writeFixture('3-guardian/overview.md', '# Nava Guardian\n\nDeveloper Preview\n\nDeterministic policy evaluation.\n');

  const findings = await scanFiles([file]);

  assert.equal(findings.length, 1);
  assert.equal(findings[0].file, file);
  assert.equal(findings[0].line, 1);
  assert.equal(findings[0].message, 'Guardian overview must describe Guardian as verdict-only or advisory');
});

test('returns no findings for clean documentation', async () => {
  const file = await writeFixture(
    'gateway/developers/clean.md',
    '# Gateway\n\nDeveloper Preview\n\nThe final integration contract is not yet complete.\n',
  );

  assert.deepEqual(await scanFiles([file]), []);
});
