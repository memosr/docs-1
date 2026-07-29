import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { test } from 'node:test';

function runCli(env) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['index.mjs'], {
      cwd: new URL('.', import.meta.url),
      env,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

function verdictFixture(overrides = {}) {
  return {
    schemaVersion: 1,
    outcome: 'approved',
    reasonCode: 'allowed',
    humanReason: 'The action satisfies the configured policy.',
    triggeringPolicyField: null,
    checks: [],
    evidence: { decodedAction: null, observations: {}, sources: [] },
    policyVersion: 3,
    latencyMs: 4,
    dataFreshness: { overall: 'fresh', sources: [] },
    trust: { level: 'high', notes: null },
    redaction: { redacted: false, fields: [] },
    usdNotional: null,
    timestamp: '2026-07-20T12:00:00.000Z',
    ...overrides,
  };
}

test('fails closed when required environment variables are missing', () => {
  const result = spawnSync(process.execPath, ['index.mjs'], {
    cwd: new URL('.', import.meta.url),
    encoding: 'utf8',
    env: {},
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing NAVA_BASE_URL and NAVA_AGENT_API_KEY/);
  assert.doesNotMatch(result.stderr, /ERR_MODULE_NOT_FOUND/);
});

test('submits the supported policy-arbiter request shape with an agent key', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test/';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?submit=${Date.now()}`);
  assert.equal(typeof module.submitAction, 'function');

  let captured;
  const requestHash = `0x${'ab'.repeat(32)}`;
  const fetchImpl = async (url, init) => {
    captured = { url, init };
    return {
      ok: true,
      status: 201,
      json: async () => ({ requestHash }),
    };
  };

  const proposedAction = {
    escrowAddress: `0x${'11'.repeat(20)}`,
    prompt: 'Swap a placeholder amount using the configured policy.',
    proposedTx: {
      protocol: 'uniswap',
      chainId: 11155111,
      to: `0x${'22'.repeat(20)}`,
      data: '0x',
      value: '0x0',
    },
    arbiter: 'policy',
  };

  assert.equal(
    await module.submitAction({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      proposedAction,
      fetchImpl,
    }),
    requestHash,
  );
  assert.equal(captured.url, 'https://nava.example.test/transactions');
  assert.equal(captured.init.method, 'POST');
  assert.equal(captured.init.headers['x-api-key'], 'test-secret');
  assert.deepEqual(JSON.parse(captured.init.body), proposedAction);
});

test('fails closed when submission does not return a request hash', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?bad-hash=${Date.now()}`);

  await assert.rejects(
    module.submitAction({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      proposedAction: {},
      fetchImpl: async () => ({
        ok: true,
        status: 201,
        json: async () => ({ requestHash: 'not-a-hash' }),
      }),
    }),
    /malformed response/,
  );
});

test('polls verdict-only status envelopes with bounded exponential backoff', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?poll=${Date.now()}`);
  assert.equal(typeof module.waitForVerdict, 'function');

  const requestHash = `0x${'cd'.repeat(32)}`;
  const responses = [
    { ok: false, status: 503 },
    {
      ok: true,
      status: 200,
      json: async () => ({ verdict: null }),
    },
    {
      ok: true,
      status: 200,
      json: async () => ({
        verdict: verdictFixture({
          outcome: 'pending',
          reasonCode: 'pending',
          humanReason: 'Evaluation is in progress.',
          policyVersion: null,
        }),
      }),
    },
    {
      ok: true,
      status: 200,
      json: async () => ({
        verdict: verdictFixture(),
      }),
    },
  ];
  const requests = [];
  const fetchImpl = async (url, init) => {
    requests.push({ url, init });
    return responses.shift();
  };
  const delays = [];

  const verdict = await module.waitForVerdict({
    baseUrl: process.env.NAVA_BASE_URL,
    apiKey: process.env.NAVA_AGENT_API_KEY,
    requestHash,
    fetchImpl,
    maxAttempts: 4,
    initialDelayMs: 10,
    maxDelayMs: 25,
    sleepFn: async (delay) => delays.push(delay),
  });

  assert.equal(verdict.outcome, 'approved');
  assert.deepEqual(delays, [10, 20, 25]);
  assert.equal(requests.length, 4);
  assert.equal(
    requests[0].url,
    `https://nava.example.test/transactions/${requestHash}/approval-status`,
  );
  assert.equal(requests[0].init.headers['x-api-key'], 'test-secret');
});

test('runs end to end and prints only the request hash, outcome, and reason', async (t) => {
  const requestHash = `0x${'ef'.repeat(32)}`;
  const server = createServer((request, response) => {
    assert.equal(request.headers['x-api-key'], 'test-secret');
    response.setHeader('content-type', 'application/json');
    if (request.method === 'POST' && request.url === '/transactions') {
      response.statusCode = 201;
      response.end(JSON.stringify({ requestHash }));
      return;
    }
    if (
      request.method === 'GET' &&
      request.url === `/transactions/${requestHash}/approval-status`
    ) {
      response.end(
        JSON.stringify({
          verdict: verdictFixture(),
        }),
      );
      return;
    }
    response.statusCode = 404;
    response.end('{}');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const { port } = server.address();

  const result = await runCli({
    ...process.env,
    NAVA_BASE_URL: `http://127.0.0.1:${port}`,
    NAVA_AGENT_API_KEY: 'test-secret',
  });

  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  assert.equal(
    result.stdout,
    `requestHash: ${requestHash}\noutcome: approved\nreason: allowed | The action satisfies the configured policy.\n`,
  );
  assert.doesNotMatch(result.stdout, /test-secret/);
});

test('surfaces the rejection reason and triggering policy field', async (t) => {
  const requestHash = `0x${'fe'.repeat(32)}`;
  const server = createServer((request, response) => {
    response.setHeader('content-type', 'application/json');
    if (request.method === 'POST') {
      response.statusCode = 201;
      response.end(JSON.stringify({ requestHash }));
      return;
    }
    response.end(
      JSON.stringify({
        verdict: verdictFixture({
          outcome: 'rejected',
          reasonCode: 'chain_not_allowed',
          humanReason: 'The proposed chain is not allowed.',
          triggeringPolicyField: 'venues.uniswap.chainAllowlist',
          checks: [
            {
              checkId: 'chain',
              status: 'failed',
              code: 'chain_not_allowed',
              humanReason: 'The proposed chain is not allowed.',
              triggeringPolicyField: 'venues.uniswap.chainAllowlist',
            },
          ],
        }),
      }),
    );
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const { port } = server.address();

  const result = await runCli({
    ...process.env,
    NAVA_BASE_URL: `http://127.0.0.1:${port}`,
    NAVA_AGENT_API_KEY: 'test-secret',
  });

  assert.equal(result.status, 2);
  assert.equal(result.stderr, '');
  assert.equal(
    result.stdout,
    `requestHash: ${requestHash}\noutcome: rejected\nreason: chain_not_allowed | The proposed chain is not allowed. | policy field: venues.uniswap.chainAllowlist\n`,
  );
  assert.doesNotMatch(result.stdout, /test-secret/);
});

test('fails closed on a malformed status envelope', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?malformed=${Date.now()}`);

  await assert.rejects(
    module.waitForVerdict({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      requestHash: `0x${'01'.repeat(32)}`,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => [],
      }),
      maxAttempts: 1,
      sleepFn: async () => {},
    }),
    /malformed status envelope/,
  );
});

test('fails closed when terminal outcome and reason code disagree', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?inconsistent=${Date.now()}`);

  await assert.rejects(
    module.waitForVerdict({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      requestHash: `0x${'02'.repeat(32)}`,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          verdict: verdictFixture({
            outcome: 'approved',
            reasonCode: 'chain_not_allowed',
            humanReason: 'Inconsistent placeholder verdict.',
            triggeringPolicyField: 'venues.uniswap.chainAllowlist',
          }),
        }),
      }),
      maxAttempts: 1,
      sleepFn: async () => {},
    }),
    /malformed verdict/,
  );
});

test('fails closed on an approved verdict missing canonical fields', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?partial=${Date.now()}`);

  await assert.rejects(
    module.waitForVerdict({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      requestHash: `0x${'05'.repeat(32)}`,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          verdict: {
            schemaVersion: 1,
            outcome: 'approved',
            reasonCode: 'allowed',
            humanReason: 'Plausible but incomplete.',
            triggeringPolicyField: null,
          },
        }),
      }),
      maxAttempts: 1,
      sleepFn: async () => {},
    }),
    /malformed verdict/,
  );
});

test('fails closed after the bounded polling attempts are exhausted', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?bounded=${Date.now()}`);
  let requests = 0;

  await assert.rejects(
    module.waitForVerdict({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      requestHash: `0x${'03'.repeat(32)}`,
      fetchImpl: async () => {
        requests += 1;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            verdict: verdictFixture({
              outcome: 'pending',
              reasonCode: 'pending',
              humanReason: 'Evaluation is in progress.',
              policyVersion: null,
            }),
          }),
        };
      },
      maxAttempts: 2,
      initialDelayMs: 1,
      maxDelayMs: 1,
      sleepFn: async () => {},
    }),
    /No terminal verdict after 2 attempts/,
  );
  assert.equal(requests, 2);
});

test('honors an abort signal before polling', async () => {
  process.env.NAVA_BASE_URL = 'https://nava.example.test';
  process.env.NAVA_AGENT_API_KEY = 'test-secret';
  const module = await import(`./index.mjs?abort=${Date.now()}`);
  const controller = new AbortController();
  controller.abort(new Error('test abort'));

  await assert.rejects(
    module.waitForVerdict({
      baseUrl: process.env.NAVA_BASE_URL,
      apiKey: process.env.NAVA_AGENT_API_KEY,
      requestHash: `0x${'04'.repeat(32)}`,
      fetchImpl: async () => {
        throw new Error('fetch should not run');
      },
      signal: controller.signal,
    }),
    /test abort/,
  );
});
