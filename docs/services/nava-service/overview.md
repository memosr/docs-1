---
title: Nava Service Overview
---

Nava Service is a NestJS TypeScript API implementing a two-part approval system for secure transaction management with a PostgreSQL database.

- Two-part approvals: requires both user approvals (Ethereum signatures) and API key approvals
- Multiple auth methods: server API keys, user Ethereum signatures, and Privy bearer tokens (for Privy quorum)
- Swagger docs at `http://localhost:3000/api` when running locally

Key features:
- Transaction lifecycle with approval recording
- V1 and V2 endpoints (V2 introduces dual auth rules and improved timestamp handling)
- Testcontainers-based E2E tests for reliable local testing

Next steps:
- Read Setup to run locally
- Review Configuration for `.env`
- See Authentication and API pages for usage


