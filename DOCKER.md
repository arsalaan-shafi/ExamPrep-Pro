# DOCKER ARCHITECTURE — EXAMPREP PRO

## Multi-Stage Container Design

All Dockerfiles follow multi-stage build patterns to minimize final image sizes and secure production containers.

### 1. Server Container (`server/Dockerfile`)
- **Stage 1 (builder)**: Installs devDependencies, generates Prisma client (`prisma generate`), compiles TypeScript to `dist/`.
- **Stage 2 (runner)**: Copies compiled `dist/`, installs production-only dependencies (`npm ci --only=production`), executes as a non-root `examprep` user (`uid: 1001`).
- **Healthcheck**: `GET /health` polled every 30s.

### 2. Candidate & Admin Containers (`client/apps/*/Dockerfile`)
- **Stage 1 (builder)**: Node.js 20 Alpine environment building Vite SPA bundles.
- **Stage 2 (runner)**: Nginx Alpine serving static HTML/CSS/JS with Gzip compression and 30-day asset caching.

---

## Container Commands

```bash
# Build development setup
docker-compose up --build

# Build production setup
docker-compose -f docker-compose.prod.yml up -d --build

# Inspect container logs
docker-compose -f docker-compose.prod.yml logs -f backend
```
