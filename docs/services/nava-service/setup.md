---
title: Setup
---

Follow these steps to run Nava Service locally.

### Prerequisites
- Node.js and pnpm
- Docker (for PostgreSQL)

### Quick Start
```bash
# From the cloned repo location (we vendored it under external/nava-service)
cd external/nava-service

# Install dependencies
pnpm install

# Start PostgreSQL
docker-compose up -d

# Configure env
cp .env.example .env
# Fill PRIVY_APP_ID and PRIVY_APP_SECRET (from Privy Dashboard > Settings > Basics)

# Build
pnpm run build

# Run migrations
pnpm run migration:run

# Start dev server
pnpm run start:dev
```

Local URLs:
- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api`


