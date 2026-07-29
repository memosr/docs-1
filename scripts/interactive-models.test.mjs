import assert from 'node:assert/strict';
import test from 'node:test';

import {
  evaluatePolicy,
  policyChecksInReview,
} from '../src/lib/policy-explorer.ts';
import { explainVerdict } from '../src/lib/verdict-explorer.ts';
import { simulateGatewayFlow } from '../src/lib/gateway-flow-explorer.ts';

test('policy explorer approves a conforming Uniswap action', () => {
  const result = evaluatePolicy({
    venue: 'uniswap',
    networkAllowed: true,
    assetAllowed: true,
    sideAllowed: true,
    sanctionsClear: true,
    contractAllowed: true,
    recipientAllowed: true,
    slippageProtected: true,
    safeRecipient: true,
    perTxCapOk: true,
  });

  assert.equal(result.illustrative, true);
  assert.equal(result.outcome, 'approved');
  assert.deepEqual(result.checks.map((check) => check.name), [
    'Venue',
    'Network',
    'Asset',
    'Trade side',
    'Sanctions',
    'Contract and function',
    'Recipient',
    'Slippage protection',
    'Sink recipient',
    'Per-transaction USD cap',
  ]);
  assert.ok(result.checks.every((check) => check.status === 'passed'));
});

test('policy explorer rejects a failed Hyperliquid execution-price check', () => {
  const result = evaluatePolicy({
    venue: 'hyperliquid',
    networkAllowed: true,
    assetAllowed: true,
    sanctionsClear: true,
    executionPriceBounded: false,
    leverageAllowed: true,
  });

  assert.equal(result.outcome, 'rejected');
  assert.equal(result.reason, 'Execution price bound did not pass.');
  assert.equal(
    result.checks.find((check) => check.name === 'Execution price bound')?.status,
    'failed',
  );
});

test('in-review policy checks are separated from preview checks', () => {
  assert.deepEqual(policyChecksInReview, []);
});

test('verdict explorer fails closed for missing, pending, rejected, and unavailable results', () => {
  assert.equal(explainVerdict('approved').mayExecute, true);
  for (const scenario of ['missing', 'pending', 'rejected', 'unavailable']) {
    const result = explainVerdict(scenario);
    assert.equal(result.mayExecute, false);
    assert.equal(result.illustrative, true);
  }
});

test('gateway explorer separates the resource-server and wrapper paths', () => {
  const resource = simulateGatewayFlow({
    path: 'resource-server',
    baseVerification: 'valid',
    guardianOutcome: 'approved',
    feeQuoted: true,
    feeSettled: true,
  });
  assert.equal(resource.result, 'resource-served');
  assert.deepEqual(resource.settlements, ['verification-fee', 'merchant-payment']);

  const wrapper = simulateGatewayFlow({
    path: 'existing-facilitator',
    baseVerification: 'valid',
    guardianOutcome: 'approved',
    feeQuoted: true,
    feeSettled: true,
  });
  assert.equal(wrapper.result, 'continue-to-existing-settlement');
  assert.deepEqual(wrapper.settlements, []);
});

test('gateway explorer never settles the merchant payment without approval', () => {
  for (const guardianOutcome of ['pending', 'rejected', 'unavailable']) {
    const result = simulateGatewayFlow({
      path: 'resource-server',
      baseVerification: 'valid',
      guardianOutcome,
      feeQuoted: true,
      feeSettled: true,
    });
    assert.notEqual(result.result, 'resource-served');
    assert.ok(!result.settlements.includes('merchant-payment'));
  }
});
