---
title: Configuration
---

Create a `.env` file (see `.env.example` in `external/nava-service`).

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=nava_user
DB_PASSWORD=nava_password
DB_DATABASE=nava_db

# Authentication
API_KEY=your-secret-api-key-here

# Privy (get from Privy Dashboard > Settings > Basics)
PRIVY_APP_ID=your-privy-app-id
PRIVY_APP_SECRET=your-privy-app-secret

# Server
PORT=3000
```

Notes:
- Database runs via `docker-compose.yml` in the service repo
- TypeORM configured via `db/datasource.ts`
- Auto-sync is for dev; use migrations for prod


