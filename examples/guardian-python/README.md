# Nava Guardian Python example [Developer Preview]

This dependency-free Python 3.9+ example submits a placeholder structured action
to Nava Service, then polls for a terminal Nava Guardian verdict with bounded
exponential backoff and a 30-second deadline. It mirrors the behavior of the
Node example in `examples/guardian-node`.

The service API is a **Developer Preview**. Configure `NAVA_BASE_URL` for your
preview environment and use an agent API key with `verdicts:create:own`.

## Prepare the action

Open `main.py` and replace the placeholder agent wallet, destination, prompt,
calldata, value, protocol, and chain ID with the exact action you intend to
evaluate. The checked-in values are illustrative and should not be executed.

Keep the API key in a secret manager. The example reads it only from the
environment and never prints it.

## Run from the repository root

PowerShell:

```powershell
$env:NAVA_BASE_URL = 'https://api.example.com'
$env:NAVA_AGENT_API_KEY = '<agent-api-key>'
python examples/guardian-python/main.py
```

macOS or Linux:

```bash
NAVA_BASE_URL='https://api.example.com' \
NAVA_AGENT_API_KEY='<agent-api-key>' \
python3 examples/guardian-python/main.py
```

Replace `https://api.example.com` with the base URL for your preview environment. Do not add
`/transactions`; the script appends the route.

The script prints only the request hash, outcome, and reason. A rejection exits
with status `2`; a timeout, malformed response, authentication failure, or
unavailable service exits with status `1`. Only an approved verdict exits with
status `0`.

## Verify locally

```bash
python3 -m compileall -q examples/guardian-python
python3 -m unittest discover --start-directory examples/guardian-python
```
