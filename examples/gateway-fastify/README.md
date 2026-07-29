# Gateway Fastify example — Developer Preview

:::caution Developer Preview

This placeholder example targets the Nava Gateway **Developer Preview**.
The real Nava Guardian payments venue, checks, and final payment field contract remain
incomplete. It is not a production deployment example.

:::

`server.mjs` protects one Fastify route with
`@navalabs/x402-guardian/fastify`. Its quote callback maps the request to one of
two fixed preview prices, so repeating the same request produces the same quote.

The example is import-safe: importing it constructs no server and makes no
network call. Running it starts a local listener; requests with an `X-PAYMENT`
header can then contact the configured placeholder facilitator.

## Placeholder environment

PowerShell:

```powershell
$env:FACILITATOR_URL = 'https://facilitator.example.invalid'
$env:FACILITATOR_API_KEY = '<facilitator-key>'
$env:MERCHANT_ADDRESS = '0x1111111111111111111111111111111111111111'
$env:NETWORK = 'base-sepolia'
$env:RESOURCE_PRICE = '40000'
$env:GUARDIAN_MODE = 'required'
$env:GUARDIAN_FEE = 'false'
node examples/gateway-fastify/server.mjs
```

The URL, address, key marker, and amount are illustrative. Use only values
issued for a controlled preview. Never commit the facilitator key or a wallet
private key.

With no payment, `GET /premium?tier=standard` returns the gate's `402`. With a
valid approved payment, the pre-handler settles through the facilitator and the
route returns `200`. Rejected payments remain `402` and never reach the route.

## Syntax check

```bash
node --check examples/gateway-fastify/server.mjs
```
