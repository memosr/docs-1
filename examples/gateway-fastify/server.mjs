import { pathToFileURL } from 'node:url';
import Fastify from 'fastify';
import { paymentGate } from '@navalabs/x402-guardian/fastify';

// #region gateway-fastify
const REQUIRED = ['FACILITATOR_URL', 'MERCHANT_ADDRESS', 'RESOURCE_PRICE'];
const MODES = new Set(['off', 'optional', 'required']);

function environment() {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }

  const network = process.env.NETWORK ?? 'base-sepolia';
  if (!['base', 'base-sepolia'].includes(network)) {
    throw new Error('NETWORK must be base or base-sepolia');
  }

  const guardianMode = process.env.GUARDIAN_MODE ?? 'required';
  if (!MODES.has(guardianMode)) {
    throw new Error('GUARDIAN_MODE must be off, optional, or required');
  }

  if (!/^\d+$/.test(process.env.RESOURCE_PRICE)) {
    throw new Error('RESOURCE_PRICE must be a base-unit integer');
  }

  return {
    facilitatorUrl: process.env.FACILITATOR_URL,
    facilitatorKey: process.env.FACILITATOR_API_KEY,
    merchant: process.env.MERCHANT_ADDRESS,
    network,
    price: BigInt(process.env.RESOURCE_PRICE),
    guardianMode,
    guardianFee: process.env.GUARDIAN_FEE === 'true',
    port: Number(process.env.PORT ?? 4040),
  };
}

export function buildServer(env = environment()) {
  const server = Fastify({ logger: true });

  const gate = paymentGate({
    network: env.network,
    payTo: env.merchant,
    facilitatorUrl: env.facilitatorUrl,
    facilitatorKey: env.facilitatorKey,
    resource: 'https://resource.example.invalid/premium',
    ctx: (request) => ({
      tier: request.query?.tier === 'extended' ? 'extended' : 'standard',
    }),
    // A fixed lookup makes re-quoting deterministic for the same request tier.
    price: ({ tier }) => ({
      amount: (tier === 'extended' ? env.price * 2n : env.price).toString(),
      description: `Placeholder ${tier} resource`,
    }),
    guardian:
      env.guardianMode === 'off'
        ? 'off'
        : { advertise: env.guardianMode, fee: env.guardianFee },
  });

  server.get('/premium', { preHandler: gate }, async (request) => ({
    message: 'Placeholder protected response',
    settlement: request.x402?.settlement,
    guardian: request.x402?.guardian,
  }));

  return server;
}
// #endregion gateway-fastify

export async function main() {
  const env = environment();
  const server = buildServer(env);
  await server.listen({ host: '127.0.0.1', port: env.port });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : 'Failed to start preview server');
    process.exitCode = 1;
  });
}
