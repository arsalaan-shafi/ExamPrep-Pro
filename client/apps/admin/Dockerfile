# STAGE 1: Build Frontend App
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY client/shared/package*.json ./client/shared/
COPY client/apps/admin/package*.json ./client/apps/admin/

COPY client/shared ./client/shared/
COPY client/apps/admin ./client/apps/admin/

WORKDIR /app/client/apps/admin
RUN npm ci
RUN npm run build

# STAGE 2: Nginx Static Serving
FROM nginx:alpine AS runner

COPY --from=builder /app/client/apps/admin/dist /usr/share/nginx/html
COPY nginx/admin-nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
