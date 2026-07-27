# DEVELOPMENT PHASES
## ExamPrep Pro — Phased Execution Plan

**Document Version:** 1.0  
**Status:** Active  
**Last Updated:** 2026-07-27  

---

## Overview

Development is organized into 10 phases. Each phase has a clear goal, defined deliverables, and an exit criterion. No phase begins until the previous is verified complete.

---

## Phase 1 — Documentation ?
**Goal:** Produce all professional documentation to blueprint the project.

**Deliverables:**
- PRODUCT_REQUIREMENTS.md
- MASTER_PLAN.md
- PROJECT_RULES.md
- IMPLEMENTATION_ROADMAP.md
- FEATURE_BREAKDOWN.md
- MODULE_SPECIFICATIONS.md
- SCREEN_FLOW.md
- DATABASE_OVERVIEW.md
- API_OVERVIEW.md
- UI_OVERVIEW.md
- PROJECT_STRUCTURE.md
- TECHNICAL_DECISIONS.md
- SECURITY_OVERVIEW.md
- TESTING_STRATEGY.md
- DEVELOPMENT_PHASES.md

**Exit Criterion:** All 15 documents complete and reviewed.

---

## Phase 2 — Infrastructure & Project Setup
**Goal:** Initialize both codebases, configure tools, and connect to the database. No features.

### Frontend Tasks
1. `npm create vite@latest client -- --template react-ts`
2. Install: TailwindCSS, React Router v6, TanStack Query, React Hook Form, Zod, Axios
3. Configure TailwindCSS with design tokens from UI_OVERVIEW.md
4. Set up path alias `@/` ? `src/`
5. Configure ESLint + Prettier with project rules
6. Create base folder structure (see PROJECT_STRUCTURE.md)
7. Create `App.tsx` with empty router shell

### Backend Tasks
1. `npm init -y` in `server/` directory
2. Install: Express, TypeScript, ts-node, Prisma, jsonwebtoken, bcryptjs, zod, multer, cors, dotenv
3. Initialize Prisma: `npx prisma init`
4. Define empty `schema.prisma`
5. Create Express app factory with middleware: cors, json, express.urlencoded
6. Create versioned router `/api/v1`
7. Create error handler middleware
8. Create logger utility

### Database Tasks
1. Create PostgreSQL database `examprep_dev`
2. Configure `DATABASE_URL` in `server/.env`
3. Run `npx prisma migrate dev --name init`
4. Verify connection with `npx prisma studio`

**Exit Criterion:** Both `npm run dev` (frontend) and `npm run dev` (backend) start without errors. Prisma connects to database.

---

## Phase 3 — Authentication & Assessment Shell
**Goal:** Candidates can log in and see the assessment dashboard. Core shell components exist.

### Database
1. Define User model (id, email, passwordHash, name, role, createdAt, updatedAt, deletedAt)
2. Define Exam model (id, title, description, isPublished, createdAt, updatedAt, deletedAt)
3. Define Attempt model (id, userId, examId, status, currentSectionId, startedAt, completedAt, consentedAt)
4. Define Section model (id, examId, type, title, order, timeLimitSeconds)
5. Define AttemptSection model (id, attemptId, sectionId, status, startedAt, completedAt, consentedAt, lastQuestionIndex)
6. Run `npx prisma migrate dev --name auth-and-shell`
7. Seed: 1 admin, 2 candidates, 1 sample exam

### Backend
1. `POST /api/v1/auth/login` — bcrypt verify + JWT sign
2. `GET /api/v1/auth/me` — JWT verify + user lookup
3. JWT authenticate middleware
4. Admin role guard middleware
5. `GET /api/v1/exams` — published exams + attempt status for current user
6. `POST /api/v1/attempts` — create or retrieve attempt
7. `GET /api/v1/attempts/:id` — full attempt state with remaining times

### Frontend
1. AuthContext (JWT storage, user state, login/logout)
2. Axios client with `Authorization` header interceptor
3. `ProtectedRoute` component — redirect to `/login` if no token
4. `AdminRoute` component — redirect to `/dashboard` if not admin
5. Login page — form with validation, error state
6. Dashboard page — list exams with status badges
7. Shared assessment header component
8. CountdownTimer component (accepts seconds, fires onExpire)
9. QuestionNavigator component (accepts questions + status map)
10. ConsentPage template component
11. InstructionsPage template component
12. CompletionScreen component

**Exit Criterion:** Candidate can log in, see the dashboard, see their exam, and click into it (landing on the consent page). Admin login redirects to admin dashboard shell.

---

## Phase 4 — Module 1: Video Interview
**Goal:** Candidates can complete the full Video Interview module.

### Database
1. Define VideoQuestion model
2. Define VideoResponse model
3. Run `npx prisma migrate dev --name video-module`
4. Seed: 3 behavioral questions in the video section

### Backend
1. `GET /api/v1/sections/:id/questions` — return video questions
2. `POST /api/v1/responses/video` — multer upload, save VideoResponse
3. Configure multer (disk storage, UUID filename, MIME + size validation)
4. `GET /api/v1/media/:filename` — authenticated file serving
5. `GET /api/v1/admin/attempts/:id/video-responses` — admin listing
6. Admin routes: question CRUD for video sections

### Frontend
1. `useMediaPermissions` hook
2. `useVideoRecorder` hook (MediaRecorder, Blob assembly)
3. `useVideoUpload` hook (FormData, progress callback)
4. DeviceCheck page
5. WebcamPreview component
6. PrepPhase component (timer, question text)
7. RecordingPhase component (timer, red indicator, stop button)
8. UploadProgress component
9. VideoQuestionPage — orchestrates all phases
10. Admin: video question list + add/edit/delete form
11. Admin: video response player per attempt

**Exit Criterion:** Full video question flow works end-to-end: device check ? prep timer ? recording ? upload ? next question ? completion.

---

## Phase 5 — Module 2: Situational Judgment Test
**Goal:** Candidates can complete the full SJT module.

### Database
1. Define SJTQuestion, SJTOption, SJTResponse models
2. Run `npx prisma migrate dev --name sjt-module`
3. Seed: 5 SJT scenarios with 4 options each

### Backend
1. `GET /api/v1/sections/:id/questions` — SJT questions + options
2. `POST /api/v1/responses/sjt` — upsert SJTResponse (validate best ? worst)
3. Admin routes: SJT question/option CRUD
4. Admin: `GET /api/v1/admin/attempts/:id/sjt-responses`

### Frontend
1. ScenarioDisplay component
2. BestWorstPicker component (mutual exclusivity logic)
3. SJTQuestionPage — timer, navigator, question flow
4. SJTReviewPage — summary before submit
5. Admin: SJT question form

**Exit Criterion:** Candidate can complete all SJT questions with Best/Worst selection, timer visible, progress saved, review + submit works.

---

## Phase 6 — Module 3: Numerical Reasoning
**Goal:** Candidates can complete the full Numerical Reasoning module.

### Database
1. Define NumQuestion, NumOption, NumResponse models
2. Run `npx prisma migrate dev --name numerical-module`
3. Seed: 8 numerical questions (mix of MCQ and dropdown, with 2 table questions)

### Backend
1. `GET /api/v1/sections/:id/questions` — numerical questions + options
2. `POST /api/v1/responses/numerical` — upsert NumResponse
3. Admin routes: numerical question CRUD (with table data JSON editor)
4. Admin: `GET /api/v1/admin/attempts/:id/num-responses`

### Frontend
1. MCQQuestion component
2. DropdownQuestion component
3. DataTable renderer component
4. NumericalQuestionPage — timer, navigator, auto-save
5. NumericalReviewPage
6. Admin: numerical question form (with table builder)

**Exit Criterion:** Candidate can complete all numerical questions (MCQ + dropdown + table), auto-save works, timer operates correctly.

---

## Phase 7 — Module 4: Spoken English
**Goal:** Candidates can complete the full Spoken English module.

### Database
1. Define SpokenQuestion, SpokenResponse models
2. Run `npx prisma migrate dev --name spoken-module`
3. Seed: 4 tasks (one of each type)

### Backend
1. `GET /api/v1/sections/:id/questions` — spoken tasks
2. `POST /api/v1/responses/spoken` — multer audio upload
3. Audio file validation (MIME, size)
4. Admin routes: spoken question CRUD + audio file upload for prompts
5. Admin: `GET /api/v1/admin/attempts/:id/spoken-responses`

### Frontend
1. `useAudioRecorder` hook
2. `useWaveform` hook (AnalyserNode + canvas data)
3. WaveformVisualizer component
4. AudioPlayer component (play/replay with counter)
5. ReadAloudTask component
6. ListenRepeatTask component
7. FreeSpeechTask component
8. ListeningComprehensionTask component
9. SpokenTaskPage — task type router + prep/record phases
10. SpokenReviewPage
11. Admin: spoken question form + audio upload

**Exit Criterion:** All 4 task types work; waveform displays during recording; audio uploads correctly; admin can listen to recordings.

---

## Phase 8 — Admin Panel (Consolidated)
**Goal:** Admin has a full management interface for all content and all data.

### Tasks
1. Admin dashboard with overview stats (exam count, user count, active attempts)
2. Exam list page with publish toggle
3. Exam detail page with sections + question counts
4. Section management (add, remove, reorder)
5. Question management per module type (routes to correct form)
6. User list + create + deactivate
7. Attempts list (filter by exam, user, status)
8. Attempt detail page (all responses, recordings, selections)
9. Admin navigation sidebar
10. Admin breadcrumb component

**Exit Criterion:** Admin can create a full exam (all 4 modules), manage all questions, create users, and review all attempt data.

---

## Phase 9 — Integration, Polish & Hardening
**Goal:** The complete flow is seamless, robust, and visually consistent.

### Integration Testing
1. Full end-to-end flow: Login ? 4 modules ? Submit ? Completion
2. Timer expiry auto-submit per module
3. Disconnect recovery (resume at correct question with correct remaining time)
4. Multi-question navigation and back/forward in SJT + Numerical

### UI Polish
1. Loading skeleton states for all data-fetching screens
2. Empty states for admin lists
3. Error boundary components at page level
4. 404 and 403 error pages
5. Consistent spacing, typography, and color usage across all pages
6. Confirm all TailwindCSS classes match the design token system in UI_OVERVIEW.md

### Cross-Browser Testing
1. Chrome — full flow
2. Firefox — full flow (audio MIME type fallback)
3. Edge — full flow
4. Safari — full flow (MP4 fallback check)

**Exit Criterion:** Zero known bugs in the critical candidate flow. Admin can perform all tasks. UI is consistent and professional.

---

## Phase 10 — Deployment
**Goal:** Platform is running on its target environment.

### Tasks
1. Configure production `.env` for server
2. Run `npx prisma migrate deploy` on production database
3. Seed admin account on production
4. Build frontend: `npm run build`
5. Serve frontend as static files or via a web server
6. Configure CORS for production domain
7. Set `NODE_ENV=production`
8. Smoke test: login ? complete assessment ? admin view

**Exit Criterion:** Platform is live, admin can log in, candidate can complete the full assessment.
