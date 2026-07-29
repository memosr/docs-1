import { pathToFileURL } from 'node:url';

// #region guardian-submit
const PROPOSED_ACTION = {
  // Replace both placeholder addresses and the action data before use.
  escrowAddress: '0x1111111111111111111111111111111111111111',
  prompt: 'Swap a placeholder amount using the configured policy.',
  proposedTx: {
    protocol: 'uniswap',
    chainId: 11155111,
    to: '0x2222222222222222222222222222222222222222',
    data: '0x',
    value: '0x0',
  },
  arbiter: 'policy',
};

export async function submitAction({
  baseUrl,
  apiKey,
  proposedAction,
  fetchImpl = fetch,
  signal,
}) {
  const response = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/transactions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(proposedAction),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Submission failed with HTTP ${response.status}`);
  }

  const body = await response.json();
  if (
    typeof body?.requestHash !== 'string' ||
    !/^0x[0-9a-fA-F]{64}$/.test(body.requestHash)
  ) {
    throw new Error('Submission returned a malformed response');
  }
  return body.requestHash;
}
// #endregion guardian-submit

// #region guardian-poll
function sleep(delayMs, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error('Polling aborted'));
      return;
    }

    const timer = setTimeout(resolve, delayMs);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason ?? new Error('Polling aborted'));
      },
      { once: true },
    );
  });
}

const OUTCOMES = new Set(['pending', 'approved', 'rejected']);
const VIOLATION_CODES = new Set([
  'decode_failure',
  'data_unavailable',
  'venue_not_allowed',
  'chain_not_allowed',
  'recipient_not_allowed',
  'asset_not_in_universe',
  'sanctioned_address',
  'side_not_allowed',
  'no_slippage_guard',
  'no_execution_price_bound',
  'sink_recipient',
  'per_tx_cap_exceeded',
  'leverage_cap_exceeded',
  'contract_or_selector_not_allowed',
]);
const REASON_CODES = new Set([...VIOLATION_CODES, 'allowed', 'pending']);
const CHECK_IDS = new Set([
  'venue',
  'chain',
  'recipient',
  'asset',
  'sanctions',
  'side',
  'slippage_guard',
  'execution_price_bound',
  'sink_recipient',
  'per_tx_cap',
  'leverage',
  'contract_selector',
]);

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasExactKeys(value, keys) {
  return (
    isObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

function isNullableString(value) {
  return value === null || typeof value === 'string';
}

function isIsoTimestamp(value) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

function isCheckResult(check) {
  return (
    hasExactKeys(check, [
      'checkId',
      'status',
      'code',
      'humanReason',
      'triggeringPolicyField',
    ]) &&
    CHECK_IDS.has(check.checkId) &&
    ['passed', 'failed', 'not_checked'].includes(check.status) &&
    (check.code === null || VIOLATION_CODES.has(check.code)) &&
    typeof check.humanReason === 'string' &&
    isNullableString(check.triggeringPolicyField)
  );
}

function isFreshnessSource(source) {
  return (
    hasExactKeys(source, ['source', 'status', 'asOf', 'ageMs']) &&
    typeof source.source === 'string' &&
    ['fresh', 'cached'].includes(source.status) &&
    isIsoTimestamp(source.asOf) &&
    Number.isInteger(source.ageMs) &&
    source.ageMs >= 0
  );
}

function isCompleteVerdict(verdict) {
  if (
    !hasExactKeys(verdict, [
      'schemaVersion',
      'outcome',
      'reasonCode',
      'humanReason',
      'triggeringPolicyField',
      'checks',
      'evidence',
      'policyVersion',
      'latencyMs',
      'dataFreshness',
      'trust',
      'redaction',
      'usdNotional',
      'timestamp',
    ]) ||
    verdict.schemaVersion !== 1 ||
    !OUTCOMES.has(verdict.outcome) ||
    !REASON_CODES.has(verdict.reasonCode) ||
    typeof verdict.humanReason !== 'string' ||
    !isNullableString(verdict.triggeringPolicyField) ||
    !Array.isArray(verdict.checks) ||
    !verdict.checks.every(isCheckResult) ||
    !hasExactKeys(verdict.evidence, [
      'decodedAction',
      'observations',
      'sources',
    ]) ||
    !(verdict.evidence.decodedAction === null ||
      isObject(verdict.evidence.decodedAction)) ||
    !isObject(verdict.evidence.observations) ||
    !Array.isArray(verdict.evidence.sources) ||
    !verdict.evidence.sources.every((source) => typeof source === 'string') ||
    !(verdict.policyVersion === null ||
      Number.isInteger(verdict.policyVersion)) ||
    !Number.isInteger(verdict.latencyMs) ||
    verdict.latencyMs < 0 ||
    !hasExactKeys(verdict.dataFreshness, ['overall', 'sources']) ||
    !['fresh', 'cached', 'mixed'].includes(verdict.dataFreshness.overall) ||
    !Array.isArray(verdict.dataFreshness.sources) ||
    !verdict.dataFreshness.sources.every(isFreshnessSource) ||
    !hasExactKeys(verdict.trust, ['level', 'notes']) ||
    !['high', 'medium', 'low'].includes(verdict.trust.level) ||
    !isNullableString(verdict.trust.notes) ||
    !hasExactKeys(verdict.redaction, ['redacted', 'fields']) ||
    typeof verdict.redaction.redacted !== 'boolean' ||
    !Array.isArray(verdict.redaction.fields) ||
    !verdict.redaction.fields.every((field) => typeof field === 'string') ||
    !(verdict.usdNotional === null ||
      (Number.isFinite(verdict.usdNotional) && verdict.usdNotional >= 0)) ||
    !isIsoTimestamp(verdict.timestamp)
  ) {
    return false;
  }

  if (verdict.outcome === 'approved') return verdict.reasonCode === 'allowed';
  if (verdict.outcome === 'pending') return verdict.reasonCode === 'pending';
  if (!VIOLATION_CODES.has(verdict.reasonCode)) return false;
  if (['decode_failure', 'data_unavailable'].includes(verdict.reasonCode)) {
    return true;
  }
  return verdict.checks.some(
    (check) =>
      check.status === 'failed' && check.code === verdict.reasonCode,
  );
}

export async function waitForVerdict({
  baseUrl,
  apiKey,
  requestHash,
  fetchImpl = fetch,
  signal,
  maxAttempts = 6,
  initialDelayMs = 1_000,
  maxDelayMs = 8_000,
  sleepFn = sleep,
}) {
  const statusUrl = `${baseUrl.replace(/\/$/, '')}/transactions/${encodeURIComponent(requestHash)}/approval-status`;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    signal?.throwIfAborted();
    const response = await fetchImpl(statusUrl, {
      method: 'GET',
      headers: { 'x-api-key': apiKey },
      signal,
    });

    let shouldRetry = response.status === 429 || response.status >= 500;
    if (response.ok) {
      let body;
      try {
        body = await response.json();
      } catch {
        throw new Error('Status endpoint returned malformed JSON');
      }

      if (
        body === null ||
        typeof body !== 'object' ||
        Array.isArray(body)
      ) {
        throw new Error('Status endpoint returned a malformed status envelope');
      }

      const verdict = body?.verdict;
      if (verdict == null) {
        shouldRetry = true;
      } else {
        if (!isCompleteVerdict(verdict)) {
          throw new Error('Status endpoint returned a malformed verdict');
        }
        if (verdict.outcome === 'pending') shouldRetry = true;
        else return verdict;
      }
    } else if (!shouldRetry) {
      throw new Error(`Status request failed with HTTP ${response.status}`);
    }

    if (attempt === maxAttempts - 1) break;
    const delayMs = Math.min(initialDelayMs * 2 ** attempt, maxDelayMs);
    await sleepFn(delayMs, signal);
  }

  throw new Error(`No terminal verdict after ${maxAttempts} attempts`);
}
// #endregion guardian-poll

async function main() {
  const required = ['NAVA_BASE_URL', 'NAVA_AGENT_API_KEY'];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    console.error(`Missing ${missing.join(' and ')}`);
    process.exitCode = 1;
    return;
  }

  const baseUrl = process.env.NAVA_BASE_URL;
  const apiKey = process.env.NAVA_AGENT_API_KEY;
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(new Error('Guardian request timed out')),
    30_000,
  );
  let requestHash;

  try {
    requestHash = await submitAction({
      baseUrl,
      apiKey,
      proposedAction: PROPOSED_ACTION,
      signal: controller.signal,
    });
    const verdict = await waitForVerdict({
      baseUrl,
      apiKey,
      requestHash,
      signal: controller.signal,
    });
    const reason = [verdict.reasonCode, verdict.humanReason];
    if (
      verdict.outcome === 'rejected' &&
      verdict.triggeringPolicyField !== null
    ) {
      reason.push(`policy field: ${verdict.triggeringPolicyField}`);
    }

    console.log(`requestHash: ${requestHash}`);
    console.log(`outcome: ${verdict.outcome}`);
    console.log(`reason: ${reason.join(' | ')}`);
    if (verdict.outcome === 'rejected') process.exitCode = 2;
  } catch (error) {
    if (requestHash) console.log(`requestHash: ${requestHash}`);
    console.log('outcome: unavailable');
    console.log(
      `reason: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
