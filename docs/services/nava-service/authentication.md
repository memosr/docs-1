---
title: Authentication
---

Nava Service supports three auth methods.

### 1) Server Authentication (API Keys)
- Header: `x-api-key: <key>`
- Full access for backend services

### 2) User Authentication (Ethereum Signatures)
- Headers: `x-ethereum-address`, `x-ethereum-signature`
- Use either `x-ethereum-timestamp` (preferred; timestamp window enforced) or `x-ethereum-message` for custom messages

### 3) Privy Authentication
- Bearer token via `Authorization: Bearer <privy-access-token>`
- Required for `/privy-quorum` endpoints

For V2 endpoints, server and user auth cannot be used simultaneously in the same request.


