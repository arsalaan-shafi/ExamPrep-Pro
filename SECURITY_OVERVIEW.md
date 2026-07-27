# SECURITY OVERVIEW
## ExamPrep Pro — Security Model & Threat Mitigations

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## 1. Security Philosophy

ExamPrep Pro is a private platform with a limited, known user base. The security model is designed to be robust against common web vulnerabilities while remaining practical for a private deployment. Phase 1 establishes a solid baseline. Advanced hardening (rate limiting per IP, audit logging, token revocation) is deferred to Phase 2.

---

## 2. Threat Model

| Threat | Likelihood | Impact | Mitigation |
|--------|-----------|--------|------------|
| Unauthorized access to candidate data | Low | High | JWT auth on all routes |
| Candidate accessing admin panel | Low | Critical | Server-side role check on every admin route |
| Password brute force | Medium | High | bcrypt hashing + Phase 2: account lockout |
| JWT token theft (XSS) | Low | High | Short expiry + Phase 2: HttpOnly cookie migration |
| Timer manipulation by candidate | Medium | Medium | Server-authoritative timer storage |
| Unauthorized video/audio file access | Low | High | Media served only to authenticated admin |
| SQL Injection | Low | Critical | Prisma parameterized queries (no raw SQL) |
| Cross-Site Request Forgery (CSRF) | Low | Medium | SPA with Bearer token auth (no cookie session) |
| File upload abuse (malicious files) | Low | Medium | MIME type + file size validation |
| Sensitive data in logs | Low | Medium | Logger redacts password, token fields |

---

## 3. Authentication Security

### 3.1 Password Hashing
- Algorithm: **bcrypt** with work factor 12
- Passwords are NEVER stored in plaintext
- Passwords are NEVER logged
- Password comparison uses `bcrypt.compare()` (timing-safe)

### 3.2 JWT Configuration
| Parameter | Value |
|-----------|-------|
| Algorithm | HS256 |
| Expiry | 8 hours (configurable via `JWT_EXPIRES_IN`) |
| Secret | Minimum 32-character random string, stored in `.env` |
| Payload | `{ sub: userId, role, iat, exp }` |

### 3.3 Token Storage
- Phase 1: `localStorage` (pragmatic for private use)
- Phase 2 hardening: migrate to `HttpOnly` cookie with `SameSite=Strict`

### 3.4 Token Validation
Every protected route runs the `authenticate` middleware:
1. Extract `Authorization: Bearer <token>` header
2. Verify signature using `JWT_SECRET`
3. Check `exp` claim — reject expired tokens
4. Load user from database (verify user still exists and is not soft-deleted)
5. Attach `req.user` for downstream use

---

## 4. Authorization (Role-Based Access Control)

### 4.1 Role Definitions
| Role | Access |
|------|--------|
| `CANDIDATE` | Own attempts, published exams, own responses |
| `ADMIN` | All data; admin CRUD operations |

### 4.2 Route Protection

**Candidate routes** (`/api/v1/*` non-admin):
- `authenticate` middleware required
- Ownership checks: candidates can only access their own attempts and responses
  - `attempt.userId === req.user.id` verified in service layer

**Admin routes** (`/api/v1/admin/*`):
- `authenticate` + `requireAdmin` middleware
- `requireAdmin` checks `req.user.role === 'ADMIN'` — rejects with 403 if false

### 4.3 Principle of Least Privilege
- Candidate API responses NEVER include: other candidates' data, correct answers (numerical), admin-only fields
- Admin API responses include full data

---

## 5. Input Validation

### 5.1 Server-Side Validation (Zod)
All request bodies are validated before reaching service logic:
- Required fields must be present
- String fields are trimmed and have max length limits
- UUIDs are validated as valid UUID format
- Enum values are validated against the allowed set
- File uploads are validated for MIME type and size

### 5.2 Client-Side Validation
- Forms are validated before submission (React Hook Form + Zod)
- Client-side validation is UX only — server-side validation is the authority

### 5.3 SQL Injection Prevention
- Prisma ORM uses parameterized queries exclusively
- No raw SQL in Phase 1
- If raw SQL is introduced in Phase 2, it must use Prisma's `$queryRaw` with tagged template literals (not string interpolation)

---

## 6. File Upload Security

### 6.1 MIME Type Validation
Video uploads accept only:
- `video/webm`
- `video/mp4`
- `video/ogg`

Audio uploads accept only:
- `audio/webm`
- `audio/ogg`
- `audio/mp4`

### 6.2 File Size Limits
- Video: Maximum 100MB (configurable via `MAX_VIDEO_SIZE_MB`)
- Audio: Maximum 50MB (configurable via `MAX_AUDIO_SIZE_MB`)
- Multer rejects files exceeding the limit before they are fully buffered

### 6.3 File Storage
- Files stored in `uploads/` directory on the server
- Filenames are UUIDs (not original filenames) — prevents directory traversal via filename
- `uploads/` directory is outside the web root — not directly served as static files
- Files served only via authenticated `/api/v1/media/:filename` endpoint

### 6.4 File Serving
```
GET /api/v1/media/:filename
  ? authenticate middleware (401 if not logged in)
  ? requireAdmin middleware (403 if not admin)
  ? serve file with Content-Type header
  ? Content-Disposition: inline (for browser preview)
```

---

## 7. Environment & Secret Management

### 7.1 Environment Variables
All secrets and environment-specific config are stored in `.env` files:
- `JWT_SECRET` — long random string, never committed
- `DATABASE_URL` — connection string with credentials
- Never hardcode any secrets in source code

### 7.2 .gitignore Enforcement
The following are always gitignored:
```
.env
.env.local
.env.production
uploads/
node_modules/
```

### 7.3 .env.example
A `.env.example` file is committed with all required keys but no values:
```
JWT_SECRET=
DATABASE_URL=
JWT_EXPIRES_IN=8h
```

---

## 8. CORS Configuration

- CORS is configured to allow requests only from the frontend origin
- Development: `http://localhost:5173`
- Production: configured via `FRONTEND_ORIGIN` environment variable
- `credentials: true` set if cookies are used in Phase 2

---

## 9. HTTP Security Headers (Phase 2)

Planned for Phase 2 using `helmet` middleware:
- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security` (HTTPS deployments)
- `Referrer-Policy: strict-origin-when-cross-origin`

---

## 10. Data Privacy

- Candidate responses and recordings are stored for admin review only
- No candidate data is shared externally
- No analytics, tracking, or third-party scripts
- Recordings are not publicly accessible — admin-only via authenticated API

---

## 11. Phase 2 Security Hardening (Backlog)

| Item | Priority |
|------|----------|
| HttpOnly cookie for JWT (XSS mitigation) | High |
| Rate limiting (express-rate-limit) | High |
| Account lockout after failed login attempts | High |
| HTTP security headers (helmet) | Medium |
| JWT token revocation (blocklist) | Medium |
| Audit logging (who accessed what, when) | Medium |
| HTTPS enforcement + HSTS | High (production) |
| Request size limiting | Medium |
