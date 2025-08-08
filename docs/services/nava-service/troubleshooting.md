---
title: Troubleshooting
---

### Database
```bash
docker-compose ps
docker-compose logs postgres
docker exec -it nava-postgres psql -U nava_user -d nava_db
docker-compose restart
```

### Build
```bash
pnpm run clean
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm run build
```

### Migrations
```bash
pnpm run migration:show
pnpm run migration:revert
pnpm run migration:run
```


