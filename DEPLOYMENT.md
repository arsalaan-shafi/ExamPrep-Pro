# DEPLOYMENT GUIDE — EXAMPREP PRO

## Quick Start (Single Command Production Deployment)

Ensure Docker and Docker Compose are installed on your host machine / VPS.

```bash
# 1. Copy Environment Variables
cp .env.example .env

# 2. Fill in Production Secrets in .env
# Make sure to change JWT_SECRET and JWT_REFRESH_SECRET to strong random strings

# 3. Spin up Production Containers
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## Production Services Topology

| Service | Container Name | Port | Description |
| :--- | :--- | :--- | :--- |
| **Nginx Proxy** | `examprep-proxy-prod` | `80` (or `443`) | Reverse proxy routing `/` to Candidate, `/admin` to Admin, `/api/v1` to Backend |
| **Backend API** | `examprep-backend-prod` | `3001` (Internal) | Node.js Express Server with Healthcheck |
| **PostgreSQL** | `examprep-postgres-prod` | `5432` (Internal) | Database instance with persistent volume `postgres_prod_data` |
| **Candidate App** | `examprep-candidate-prod` | `80` (Internal) | Nginx Alpine serving Candidate Vite bundle |
| **Admin App** | `examprep-admin-prod` | `80` (Internal) | Nginx Alpine serving Admin Vite bundle |

---

## Applying Database Migrations & Seed Data

To apply initial Prisma migrations and seed the production database:

```bash
# Run Prisma Migration
docker exec -it examprep-backend-prod npm run prisma:migrate

# Seed Initial Admin & Assessment Data (Optional)
docker exec -it examprep-backend-prod npx ts-node prisma/seed.ts
```

---

## SSL / HTTPS Setup via Certbot

To enable SSL/HTTPS on your domain:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d examprep.yourdomain.com
```
