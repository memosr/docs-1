---
title: V2 User Management
---

This page summarizes V2 user creation and retrieval. Full examples are in the vendored repo:
`external/nava-service/docs/v2-user-creation-api.md`.

Base URL: `http://localhost:3001` (default in examples)

### Endpoints
- `POST /v2/users`
- `GET /v2/users/{ethereumAddress}`

### Authentication
- Either server API key (`x-api-key`) OR Ethereum signature headers
- Do not send both on the same request

See the examples file for cURL and JS usage, error responses, and differences from V1 (larger timestamp window, dual-auth rules, non-creating guards).


