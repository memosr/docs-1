# Existing facilitator example — Developer Preview

:::caution Developer Preview

This placeholder example targets the Nava Gateway **Developer Preview**.
The real Nava Guardian payments venue, checks, and final payment field contract remain
incomplete. It is not a production facilitator example.

:::

`verify.mjs` wraps a stub x402 verifier with `withGuardian` and also exposes a
direct `verifyPayment` handler. Its response adapter demonstrates approved,
rejected, timeout, and error handling while passing unknown reason codes through.

Importing or running the example makes no network call. The runnable output uses
canned `GuardianResult` objects only. `createWrappedVerifier` and
`verifyDirectly` contact the configured Nava Guardian only when your application
explicitly calls the returned functions.

Keep the payer-scoped Nava Guardian key in a secret manager. The current
`paymentPayload.navaApiKey` channel is unsigned and must be treated as a preview
limitation; do not log or persist the envelope with that field intact.

## Syntax check

```bash
node --check examples/gateway-facilitator/verify.mjs
```
