# TESTING STRATEGY
## ExamPrep Pro — Testing Approach & Coverage

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## 1. Testing Philosophy

> Every critical path must have a test. Every edge case must have a description. Every deployment must be validated before use.

Testing for ExamPrep Pro follows a pragmatic, risk-based approach. We focus testing effort on the highest-risk areas:
- Assessment flow correctness (wrong state transitions corrupt exam data)
- Timer accuracy and server-side authority
- Media recording pipeline reliability
- Authentication and authorization correctness
- Data persistence and resume behavior

---

## 2. Testing Levels

### 2.1 Unit Tests
**Scope:** Individual functions, utilities, and hooks in isolation.  
**Tools:** Vitest (frontend), Jest (backend)  
**Target Coverage:** = 80% for all utility functions and service functions

**What to unit test:**
- `formatTime(seconds)` — correct MM:SS output
- `calculateRemaining(startedAt, durationSeconds)` — correct remaining seconds
- `mediaUtils.getSupportedMimeType()` — MIME detection logic
- `hashPassword()` and `verifyPassword()` — bcrypt wrappers
- `jwtUtils.sign()` and `jwtUtils.verify()` — JWT helpers
- All Zod validator schemas — valid and invalid inputs

---

### 2.2 Component Tests
**Scope:** React components in isolation with mocked props and hooks.  
**Tools:** Vitest + React Testing Library  
**Target Coverage:** All stateful components

**What to component test:**
| Component | Key Tests |
|-----------|-----------|
| `CountdownTimer` | Renders correct time; triggers `onExpire` callback; changes color class at thresholds |
| `QuestionNavigator` | Renders all buttons; correct state classes; click fires navigation callback |
| `BestWorstPicker` | Cannot select same option for Best and Worst; Submit disabled when incomplete |
| `DataTable` | Renders correct headers and rows from JSON tableData |
| `WaveformVisualizer` | Canvas renders; does not crash when analyser node is null |
| `WebcamPreview` | Renders video element; applies mirrored class |
| `ProgressBar` | Correct width percentage |
| `Modal` | Renders children; close button fires onClose |

---

### 2.3 API Integration Tests
**Scope:** Express API endpoints tested against a real test database.  
**Tools:** Jest + Supertest + Prisma (test DB)  
**Target Coverage:** All API endpoints — happy paths + critical error paths

**Test Database:** Separate PostgreSQL database (`examprep_test`) seeded before each test suite.

**Critical API tests:**

#### Auth
- `POST /auth/login` — valid credentials returns JWT with correct role
- `POST /auth/login` — invalid password returns 401
- `POST /auth/login` — missing email returns 400
- `GET /auth/me` — valid token returns user; expired token returns 401

#### Attempts
- `POST /attempts` — creates new attempt; idempotent (returns existing if duplicate)
- `GET /attempts/:id` — returns attempt with correct remaining timer
- `POST /attempts/:id/sections/:sid/start` — sets `startedAt`; cannot be called twice
- `POST /attempts/:id/sections/:sid/submit` — sets `completedAt`; cannot be called after completed

#### Responses
- `POST /responses/sjt` — saves correct `bestOptionId` and `worstOptionId`
- `POST /responses/sjt` — rejects same option for best and worst
- `POST /responses/numerical` — saves response; upserts on duplicate
- `POST /responses/video` — accepts valid video file; rejects oversized file; rejects invalid MIME

#### Admin
- All admin routes return 403 for CANDIDATE role
- `POST /admin/exams` — creates exam; validates required fields
- `PATCH /admin/exams/:id/publish` — toggles `isPublished`
- `POST /admin/users` — creates user with hashed password
- `GET /admin/attempts` — returns filtered list by examId

---

### 2.4 Hook Tests
**Scope:** Custom React hooks in isolation using `renderHook`.  
**Tools:** Vitest + React Testing Library

| Hook | Key Tests |
|------|-----------|
| `useTimer` | Counts down correctly; fires `onExpire`; stops on unmount; initializes from server value |
| `useMediaPermissions` | Returns `denied` state when `getUserMedia` is rejected |
| `useVideoRecorder` | `start()` calls `MediaRecorder.start()`; `stop()` assembles Blob |
| `useAudioRecorder` | Same as video recorder but audio-only constraints |
| `useAuth` | Returns user after login; clears state on logout; redirects on 401 |

---

### 2.5 End-to-End Tests
**Scope:** Full user journeys through the browser.  
**Tools:** Playwright  
**Environment:** Runs against a seeded test instance  
**Target:** All critical candidate flows + key admin flows

#### E2E Test Suite: Candidate Flows

| Test | Description |
|------|-------------|
| Login flow | Candidate logs in with valid credentials ? lands on dashboard |
| Invalid login | Invalid password ? error message shown, no redirect |
| Start SJT module | Dashboard ? Consent ? Instructions ? First question loads |
| Complete SJT question | Select Best + Worst ? Submit ? Navigator updates ? Next question |
| SJT timer expiry | Timer runs out ? module auto-submits ? review/complete screen |
| SJT progress resume | Submit 3 answers ? close tab ? reopen ? resume at question 4 |
| Numerical MCQ | Select option ? auto-save ? navigator shows answered |
| Submit exam | Complete all modules ? completion screen shown ? exam marked complete |
| Completed exam | Logged-in candidate ? completed exam is greyed out on dashboard |

#### E2E Test Suite: Admin Flows

| Test | Description |
|------|-------------|
| Admin login | Admin credentials ? admin dashboard |
| Create exam | Fill form ? exam appears in list |
| Publish exam | Toggle publish ? exam visible to candidate |
| Add SJT question | Fill scenario + 4 options ? question appears in list |
| View attempt | Click attempt ? see candidate responses |

#### E2E Test Suite: Video & Spoken (Mocked Media)
- Playwright intercepts `getUserMedia` with a synthetic stream
- Recording phases start and stop correctly
- Upload succeeds with a synthetic file

---

## 3. Test Data Management

### 3.1 Database Seeding
`prisma/seed.ts` creates:
- 1 admin user
- 2 candidate users
- 1 published exam with all 4 module types
- Sample questions per module (3 per section minimum)

### 3.2 Test Isolation
- Integration tests use transactions that are rolled back after each test
- E2E tests reset the test database before each run

---

## 4. Testing Tools Summary

| Layer | Tool | Purpose |
|-------|------|---------|
| Unit (frontend) | Vitest | Fast, Vite-native test runner |
| Component (frontend) | React Testing Library | DOM-based component testing |
| Unit (backend) | Jest | Service and utility function tests |
| API Integration | Jest + Supertest | HTTP endpoint testing |
| Hook testing | React Testing Library `renderHook` | Custom hook isolation |
| E2E | Playwright | Full browser automation |
| Mock media | Playwright `page.addInitScript` | Synthetic MediaStream |
| Coverage | Vitest (frontend), Istanbul (backend) | Line + branch coverage |

---

## 5. Continuous Integration (CI) Strategy

Phase 1: Local test runs only.  
Phase 2: GitHub Actions or equivalent CI:
1. `npm test` — run unit + integration tests
2. `npm run e2e` — run Playwright E2E suite
3. Fail build on test failure or coverage drop below threshold

---

## 6. Manual Testing Checklist (Pre-Deployment)

### Browser Compatibility
- [ ] Chrome (latest) — all 4 modules complete
- [ ] Firefox (latest) — all 4 modules complete (check audio MIME type)
- [ ] Edge (latest) — all 4 modules complete
- [ ] Safari (latest) — all 4 modules complete (check video/audio MP4 fallback)

### Media Recording
- [ ] Video records and uploads successfully on Chrome
- [ ] Audio records and uploads successfully on Chrome
- [ ] Waveform displays during recording
- [ ] Timer auto-stops recording correctly

### Timer Behavior
- [ ] Module timer survives page refresh (resumes correctly)
- [ ] Question-level prep timer transitions to recording automatically
- [ ] Timer turns amber, then red at correct thresholds
- [ ] Timer auto-submit fires on expiry

### Admin Panel
- [ ] Create exam ? add sections ? add questions ? publish
- [ ] View candidate attempt with all response types
- [ ] Play video recording in admin panel
- [ ] Play audio recording in admin panel

### Security
- [ ] Candidate cannot access `/admin/*` routes
- [ ] Expired JWT redirects to login
- [ ] Uploading a .exe file as video is rejected
