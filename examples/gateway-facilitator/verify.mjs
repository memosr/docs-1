import { pathToFileURL } from 'node:url';
import { verifyPayment, withGuardian } from '@navalabs/x402-guardian';

// #region gateway-wrap
// Replace this stub with the facilitator's existing exact-payment verifier.
export async function theirVerify(paymentPayload, paymentRequirements) {
  const authorization = paymentPayload?.payload?.authorization;
  if (!authorization || paymentRequirements?.scheme !== 'exact') {
    return { isValid: false, invalidReason: 'invalid x402 payment shape' };
  }
  return { isValid: true, payer: authorization.from };
}

export function createWrappedVerifier(config) {
  // The wrapper contacts Guardian only after theirVerify returns isValid: true.
  const verify = withGuardian(theirVerify, config);
  return async (paymentPayload, paymentRequirements) => {
    try {
      const result = await verify(paymentPayload, paymentRequirements);
      if (result.isValid && result.guardianStatus === 'approved') return result;
      return {
        ...result,
        isValid: false,
        invalidReason: result.invalidReason ?? 'Guardian did not approve',
      };
    } catch {
      return { isValid: false, invalidReason: 'Guardian verification error' };
    }
  };
}
// #endregion gateway-wrap

export function adaptGuardianResult(result) {
  const outcome = result.verdict?.outcome;
  if (outcome === 'approved') {
    return { isValid: true, guardianStatus: 'approved' };
  }
  if (outcome === 'rejected') {
    return {
      isValid: false,
      guardianStatus: 'rejected',
      reasonCode: result.verdict.reasonCode,
      invalidReason: result.verdict.humanReason,
    };
  }
  return {
    isValid: false,
    guardianStatus: result.status,
    invalidReason: result.reason ?? 'Guardian unavailable',
  };
}

export async function verifyDirectly(paymentPayload, paymentRequirements, config) {
  const result = await verifyPayment(
    { paymentPayload, paymentRequirements },
    config,
    { intervalMs: 1_000, maxAttempts: 20 },
  );
  return adaptGuardianResult(result);
}

export function demoResults() {
  return [
    adaptGuardianResult({
      approved: true,
      status: 'approved',
      verdict: {
        outcome: 'approved',
        reasonCode: 'allowed',
        humanReason: 'Placeholder approval',
      },
    }),
    adaptGuardianResult({
      approved: false,
      status: 'rejected',
      verdict: {
        outcome: 'rejected',
        // Deliberately unknown: pass through rather than maintaining an allowlist.
        reasonCode: 'future_policy_reason',
        humanReason: 'Placeholder rejection',
      },
    }),
    adaptGuardianResult({
      approved: false,
      status: 'error',
      reason: 'Placeholder Guardian error',
    }),
  ];
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  for (const result of demoResults()) {
    console.log(JSON.stringify(result));
  }
}
