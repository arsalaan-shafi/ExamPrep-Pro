# ENVIRONMENT CONFIGURATION — EXAMPREP PRO

## Required Variables Schema

| Variable | Type | Mode Required | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | `development \| test \| production` | All | Application environment |
| `PORT` | `number` | All | Express server HTTP port (default `3001`) |
| `DATABASE_URL` | `string` | All | PostgreSQL connection string |
| `JWT_SECRET` | `string` (min 16 chars) | Production (Fail-fast check) | Secret key for access token signing |
| `JWT_REFRESH_SECRET` | `string` (min 16 chars) | Production (Fail-fast check) | Secret key for refresh token signing |
| `JWT_EXPIRES_IN` | `string` | Optional | Access token lifetime (default `8h`) |
| `JWT_REFRESH_EXPIRES_IN` | `string` | Optional | Refresh token lifetime (default `7d`) |
| `UPLOAD_DIR` | `string` | Optional | Local disk path for uploaded recordings (default `./uploads`) |
| `MAX_VIDEO_SIZE_MB` | `number` | Optional | Max allowed video file size in MB (default `100`) |
| `MAX_AUDIO_SIZE_MB` | `number` | Optional | Max allowed audio file size in MB (default `50`) |
