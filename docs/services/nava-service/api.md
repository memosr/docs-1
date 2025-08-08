---
title: API Overview
---

Base URL: `http://localhost:3000`
Swagger: `http://localhost:3000/api`

### Core
- `GET /` — Health check
- `GET /protected` — Protected test

### Users (V1)
- `POST /v1/users` — Create user (server auth)
- `GET /v1/users/by-ethereum/{address}` — Find user (server auth)

### Transactions
- `GET /v1/users/{address}/transactions` — List (server auth)
- `POST /v1/users/{address}/transactions` — Create (server auth)
- `GET /v1/transactions/{id}` — Get (server auth)

### Approvals
- `GET /v1/transactions/{id}/approvals` — List (server auth)
- `POST /v1/transactions/{id}/approvals` — Create (server auth)
- `GET /v1/transactions/{id}/api-key-approvals` — List (server auth)
- `POST /v1/transactions/{id}/api-key-approvals` — Create (server auth)

### User Settings
- `GET /v1/my/settings` — Get own (Ethereum auth)
- `PATCH /v1/my/settings` — Update own (Ethereum auth)
- `GET /v1/users/{address}/settings` — Get (server auth)
- `PATCH /v1/users/{address}/settings` — Update (server auth)

### Privy Quorum
- `POST /privy-quorum` — Create quorum request (Privy auth)


