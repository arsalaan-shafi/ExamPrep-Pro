#!/bin/sh
# ExamPrep Pro — Docker Entrypoint
# Runs database migration before server startup.
# Ensures schema is always current on fresh deployments.

set -e

echo "[Entrypoint] Starting ExamPrep Pro Server..."
echo "[Entrypoint] Environment: $NODE_ENV"
echo "[Entrypoint] Running Prisma database migrations..."

# Apply pending migrations (idempotent — safe to run on every startup)
npx prisma migrate deploy

echo "[Entrypoint] Database migrations applied successfully."
echo "[Entrypoint] Starting Node.js server..."

exec node dist/server.js
