---
title: API Examples
---

For convenience, here are quick links and excerpts from the vendored examples:

- User/Ethereum flow and server/API key flow:
  - See `external/nava-service/docs/v2-api-examples.md`

Example: fetch user transactions as server
```bash
curl -X GET "http://localhost:3001/transactions/users/0x742d35Cc6634C0532925a3b8D34B0d6c7E3C8B4E" \
  -H "x-api-key: your-server-api-key"
```

Example: approve a transaction as user (timestamp-based)
```bash
curl -X POST "http://localhost:3001/transactions/<txId>/approvals" \
  -H "Content-Type: application/json" \
  -H "x-ethereum-address: <address>" \
  -H "x-ethereum-signature: <signature>" \
  -H "x-ethereum-timestamp: <ms-since-epoch>" \
  -d '{"approved": true}'
```


