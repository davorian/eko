# Troubleshooting Guide

## Node.js Version Compatibility

### Issue: Prisma "fetch failed" Error

**Symptoms:**
- API returns 500 error when creating sessions
- Prisma error: `Cannot fetch data from service: fetch failed`
- Database connection works via psql but fails in application

**Root Cause:**
Node.js version 23.x is NOT compatible with:
- Prisma query engine binaries
- Jest (requires ^18.14.0 || ^20.0.0 || ^22.0.0 || >=24.0.0)
- Many other Node ecosystem tools

**Solution:**
Switch to Node.js 22.x LTS (Long Term Support)

```bash
# If using nvm (Node Version Manager)
nvm install 22
nvm use 22

# Verify version
node -v  # Should show v22.x.x

# Reinstall dependencies
rm -rf node_modules yarn.lock
yarn install

# Regenerate Prisma client
npx prisma generate --schema=apps/api-server/prisma/schema.prisma
```

### Automatic Node Version Management

This project includes a `.nvmrc` file specifying Node 22. If you use nvm:

```bash
# In project root
nvm use
# Automatically switches to Node 22
```

### Alternative: Use Node 24.x

Node 24.x is also supported. Update `.nvmrc` to `24` if preferred.

## Testing Infrastructure

### Vitest (Not Jest)

This project uses **Vitest** instead of Jest for better Node.js compatibility and performance.

Run tests:
```bash
# All tests
npx vitest

# Watch mode
npx vitest watch

# UI mode
npx vitest --ui
```

### Playwright E2E Tests

End-to-end tests use Playwright:

```bash
# Install Playwright browsers
npx playwright install

# Run E2E tests
npx playwright test

# Run in UI mode
npx playwright test --ui
```

## Database Issues

### PostgreSQL Not Running

```bash
# Check if PostgreSQL is running
ps aux | grep postgres

# Start PostgreSQL (macOS with Homebrew)
/opt/homebrew/opt/postgresql@15/bin/pg_ctl \
  -D /opt/homebrew/var/postgresql@15 start

# Or use brew services
brew services start postgresql@15
```

### Database Schema Out of Sync

```bash
# Push schema to database
DATABASE_URL="postgresql://USER@localhost:5432/eko_tutor?schema=public" \
  npx prisma db push --schema=apps/api-server/prisma/schema.prisma

# Or run migrations
npx prisma migrate dev --schema=apps/api-server/prisma/schema.prisma
```

## CORS Errors

### Frontend Can't Connect to API

**Error:** `Access-Control-Allow-Origin header is present`

**Fix:** Ensure the frontend port is allowed in CORS configuration.

Check `apps/api-server/src/main.ts:28-33`:
```typescript
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com']
    : ['http://localhost:4200', 'http://localhost:4201', 'http://localhost:3000'],
  credentials: true,
}));
```

Add your frontend port if it's different.

## Module Resolution Issues

### Cannot Find Module '@eko/orchestrator'

**Issue:** TypeScript path mappings don't work with tsx in Node 23.x

**Temporary Fix:** Use simple imports in `apps/api-server/src/main.ts:111`:
```typescript
// Temporarily using simple version without orchestrator
import interactionRoutes from './routes/interactions';
```

**Permanent Fix:** Switch to Node 22.x, then:
```typescript
// Use orchestrator-powered version
import interactionRoutes from './routes/interactions-v2';
```

## Development Servers

### Starting All Services

```bash
# Terminal 1: API Server
DATABASE_URL="postgresql://USER@localhost:5432/eko_tutor?schema=public" \
REDIS_URL="redis://localhost:6379" \
ANTHROPIC_API_KEY="your-key-here" \
PORT=3333 \
NODE_ENV=development \
npx tsx apps/api-server/src/main.ts

# Terminal 2: Frontend
npx nx serve tutor-web

# Terminal 3: Redis (if not running)
redis-server
```

### Quick Health Check

```bash
# API
curl http://localhost:3333/health

# Frontend (should return HTML)
curl http://localhost:4201
```

## Getting Help

1. Check this troubleshooting guide first
2. Verify Node.js version: `node -v` (should be 22.x or 24.x)
3. Check all services are running:
   - PostgreSQL: `ps aux | grep postgres`
   - Redis: `redis-cli ping`
   - API: `curl http://localhost:3333/health`
4. Check the error logs in the terminal where services are running
