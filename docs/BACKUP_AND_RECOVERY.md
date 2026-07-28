# ExamPrep Pro — Backup, Disaster Recovery & High Availability Guide

This document outlines the backup strategies, media storage redundancy, recovery procedures, and high availability setup for ExamPrep Pro.

---

## 1. Database Backup Strategy (PostgreSQL)

### Daily Automated Backup (`pg_dump`)

Schedule daily compressed PostgreSQL database backups using `pg_dump`:

```bash
pg_dump -h localhost -U postgres -d examprep -F c -b -v -f "/backups/examprep_$(date +%Y%m%d_%H%M%S).dump"
```

### Point-in-Time Recovery (PITR)

Enable Write-Ahead Logging (WAL) archiving in `postgresql.conf`:

```ini
wal_level = replica
archive_mode = on
archive_command = 'cp %p /var/lib/postgresql/wal_archive/%f'
```

---

## 2. Media File Storage Redundancy

For production environments, set `STORAGE_PROVIDER="S3"` or `STORAGE_PROVIDER="GCS"`.
- Enable S3 / GCS Bucket Versioning.
- Configure Cross-Region Replication (CRR) for audio and video interview recordings.

---

## 3. Disaster Recovery Procedures

### Database Restoration

To restore from a `.dump` backup file:

```bash
pg_restore -h localhost -U postgres -d examprep --clean --verbose "/backups/examprep_20260728_090000.dump"
```

### Application Failover & Health Checks

1. Verify liveness check at `GET /api/v1/health`.
2. Verify component readiness at `GET /api/v1/ready` (validates database connection and storage writability).
3. If primary database is unresponsive, container orchestration (Docker / Kubernetes) automatically restarts backend pods or routes traffic to read replica.
