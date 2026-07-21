# Nava Guardian Node example [Developer Preview]

This dependency-free Node 18+ example submits a placeholder structured action
to Nava Service, then polls for a terminal Nava Guardian verdict with bounded
exponential backoff and a 30-second abort deadline.

The service API is a **Developer Preview**. Configure `NAVA_BASE_URL` for your
preview environment and use an agent API key with `verdicts:create:own`.

## Prepare the action

Open `index.mjs` and replace the placeholder agent wallet, destination, prompt,
calldata, value, protocol, and chain ID with the exact action you intend to
evaluate. The checked-in values are illustrative and should not be executed.

Keep the API key in a secret manager. The example reads it only from the
environment and never prints it.

## Run from the repository root

PowerShell:

```powershell
$env:NAVA_BASE_URL = 'https://api.example.com'
$env:NAVA_AGENT_API_KEY = '<agent-api-key>'
node examples/guardian-node/index.mjs
```

macOS or Linux:

```bash
NAVA_BASE_URL='https://api.example.com' \
NAVA_AGENT_API_KEY='<agent-api-key>' \
node examples/guardian-node/index.mjs
```

Replace `https://api.example.com` with the base URL for your preview environment. Do not add
`/transactions`; the script appends the route.

The script prints only the request hash, outcome, and reason. A rejection exits
with status `2`; a timeout, malformed response, authentication failure, or
unavailable service exits with status `1`. Only an approved verdict exits with
status `0`.

## Verify locally

```bash
node --check examples/guardian-node/index.mjs
node --test examples/guardian-node/index.test.mjs
```
