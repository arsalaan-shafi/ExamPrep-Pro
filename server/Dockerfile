# ==========================================
# STAGE 1: Build Stage
# ==========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root & server package manifests
COPY package*.json ./
COPY server/package*.json ./server/
COPY server/prisma ./server/prisma/

WORKDIR /app/server
RUN npm ci

COPY server/src ./src
COPY server/tsconfig.json ./

RUN npm run prisma:generate
RUN npm run build

# ==========================================
# STAGE 2: Production Runtime
# ==========================================
FROM node:20-alpine AS runner

WORKDIR /app/server

ENV NODE_ENV=production
ENV PORT=3001

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S examprep -u 1001 -G nodejs

COPY package*.json ./../
COPY server/package*.json ./
COPY server/prisma ./prisma/

RUN npm ci --only=production
RUN npm run prisma:generate

COPY --from=builder /app/server/dist ./dist

# Create uploads directory with non-root ownership
RUN mkdir -p uploads/video uploads/audio && chown -R examprep:nodejs /app/server

USER examprep

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

CMD ["node", "dist/server.js"]
