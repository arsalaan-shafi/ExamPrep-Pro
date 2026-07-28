# ExamPrep Pro Server — Multi-stage Production Dockerfile
# Stage 1: Build TypeScript
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first (layer cache optimization)
COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --no-audit --ignore-scripts

COPY . .

RUN npm run build
RUN npx prisma generate

# ─── Stage 2: Production runtime ───────────────────────────────────────────────
FROM node:20-alpine AS runner

# Add non-root user for security
RUN addgroup -S examprep && adduser -S examprep -G examprep

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Copy production dependencies from builder
COPY package*.json ./
RUN npm ci --only=production --no-audit --ignore-scripts

# Copy compiled app and Prisma client
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma

# Copy and set up entrypoint script
COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

# Switch to non-root user
RUN chown -R examprep:examprep /app
USER examprep

EXPOSE 5000

# Kubernetes liveness probe — lightweight (no DB check)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

# Uses entrypoint to run migrations before starting server
ENTRYPOINT ["/app/docker-entrypoint.sh"]
