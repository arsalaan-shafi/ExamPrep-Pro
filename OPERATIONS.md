# OPERATIONS & MAINTENANCE — EXAMPREP PRO

## Healthcheck & Monitoring

- **Liveness & Readiness Endpoint**: `GET /health`
  - Returns `200 OK` with `{ status: "ok", timestamp: "..." }`.
  - Used by Docker daemon and load balancers to monitor process health.

## Database Backup & Restore Strategy

### Automated Database Backup

```bash
# Create PostgreSQL dump
docker exec examprep-postgres-prod pg_dump -U user examprep > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Database Restore

```bash
# Restore PostgreSQL dump
cat backup_file.sql | docker exec -i examprep-postgres-prod psql -U user -d examprep
```

## Structured Telemetry Audit Logs

Audit logs are emitted with ISO timestamps and structured JSON payloads for candidate activities (`EXAM_DISCOVERED`, `ATTEMPT_CREATED`, `SECTION_STARTED`, `RESPONSE_SAVED`, `MEDIA_RECORDED`, `SECTION_SUBMITTED`, `ATTEMPT_COMPLETED`).
