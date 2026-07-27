# STAGE 1: Build Frontend App
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY client/shared/package*.json ./client/shared/
COPY client/apps/candidate/package*.json ./client/apps/candidate/

COPY client/shared ./client/shared/
COPY client/apps/candidate ./client/apps/candidate/

WORKDIR /app/client/apps/candidate
RUN npm ci
RUN npm run build

# STAGE 2: Nginx Static Serving
FROM nginx:alpine AS runner

COPY --from=builder /app/client/apps/candidate/dist /usr/share/nginx/html
COPY nginx/candidate-nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
