---
title: API Keys and Approvers
---

The service implements API key approvers as part of the two-part approval model. Use the provided script to register API keys.

### Create an API Key Approver
```bash
# From external/nava-service (Docker DB must be running)
pnpm run create-approver -- --api-key "your-secure-key-123" --name "Production Approver"

# Or create without a name
pnpm run create-approver -- --api-key "another-secure-key-456"

# Help
pnpm run create-approver -- --help
```

Notes:
- Keys are hashed with bcrypt and cannot be retrieved later
- Each API key can only be registered once
- Use strong, randomly generated keys and store securely

### Using API Keys for Approvals
```bash
curl -X POST "http://localhost:3000/v1/transactions/{transactionId}/api-key-approvals" \
  -H "x-api-key: your-secure-key-123" \
  -H "x-approver-api-key: your-secure-key-123" \
  -H "Content-Type: application/json" \
  -d '{"approved": true}'
```


