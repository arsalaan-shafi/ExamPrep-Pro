# ExamPrep Pro — Enterprise AI Assessment Platform

ExamPrep Pro is an offline, AI-powered SHL / AMCAT practice simulator and assessment platform. It includes multi-module assessment engines (Numerical Reasoning, Situational Judgment SJT, Reading Comprehension, Typing Speed & Quality, Spoken Response, and Video Interview), real-time AI Proctoring & Integrity tracking, Spoken & Video AI Communication Analysis, Candidate & Admin Analytics, and PDF Report Export.

---

## Technical Stack

- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL.
- **Frontend**: React, TypeScript, Vite, TailwindCSS, Lucide Icons.
- **AI Services**: Asynchronous AI Analysis Engines (Communication, Video Visual Presence, Reading Analytics, Writing Structure, Final AI Report).
- **Proctoring**: Real-time media overlay stream, browser tab/window focus detection, timestamped observation timeline, and Integrity Score meter.

---

## Folder Structure

```
ExamPrep-Pro/
├── server/                    # Node.js Express TypeScript Backend
│   ├── prisma/                # Prisma schema & migrations
│   ├── src/
│   │   ├── controllers/       # REST API Controllers (Proctoring, AI, Reading, Typing, Analytics)
│   │   ├── middleware/        # Security, Auth, Rate Limiter, Input Sanitizer, Error Handler
│   │   ├── repositories/      # Prisma Data Access Layer
│   │   ├── routes/            # Candidate, Admin, Proctoring, AI & Analytics Routes
│   │   ├── services/          # Core Business Logic & AI Analysis Services
│   │   └── tests/             # Jest Automated Integration Test Suite
├── client/
│   ├── apps/
│   │   ├── candidate/         # Candidate Practice Assessment Web App
│   │   └── admin/             # Admin Platform Management & Candidate Review Portal
│   └── shared/                # Shared Components (FinalAiReportCard, etc.)
└── README.md
```

---

## Installation & Environment Setup

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **PostgreSQL**: Local or cloud PostgreSQL instance

### 1. Database Setup

Create a PostgreSQL database (e.g. `examprep`):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/examprep?schema=public"
JWT_SECRET="super-secret-enterprise-jwt-key"
PORT=5000
```

Run schema sync and generate Prisma Client:

```bash
cd server
npm install
npx prisma db push
```

### 2. Running Backend Server

```bash
cd server
npm run dev
```

The Express API server starts on `http://localhost:5000/api/v1`.

### 3. Running Candidate App

```bash
cd client/apps/candidate
npm install
npm run dev
```

### 4. Running Admin Portal App

```bash
cd client/apps/admin
npm install
npm run dev
```

---

## API Reference Overview

### Candidate Assessment APIs
- `GET /api/v1/attempts/:id/timer` — Server-authoritative global 30-min timer sync.
- `POST /api/v1/attempts/:id/auto-submit` — Auto-submit timeout trigger.
- `GET /api/v1/reading/:attemptId/passage` — Load DB reading passage & questions.
- `POST /api/v1/typing/:attemptId/autosave` — 10-second draft autosave.
- `POST /api/v1/proctoring/:attemptId/event` — Log timestamped proctoring observation.
- `GET /api/v1/ai/:attemptId/report` — Fetch comprehensive Final AI Report.
- `GET /api/v1/analytics/candidate` — Fetch candidate skill trends and history.

### Admin Management APIs
- `GET /api/v1/admin/attempts/:attemptId` — Inspect candidate spoken scores, video visual presence, and integrity timeline.
- `GET /api/v1/analytics/admin` — Fetch platform-wide completion rate, score distribution, and risk summaries.

---

## Automated Test Suite

Run all Jest unit & integration test suites:

```bash
cd server
npm test
```

Includes test coverage for:
- JWT Authentication & Authorization
- Exam Lifecycle & Section Transitions
- Typing Scoring WPM/CPM & AI Fallbacks
- Media Upload Validation & Security
- Proctoring Event Logging & Integrity Score Evaluation
- Candidate & Admin Analytics APIs

---

## Security & Proctoring Principles

1. **Non-Accusatory Integrity Logging**: The proctoring engine logs timestamped events (`TAB_SWITCH`, `WINDOW_BLUR`, `CAMERA_LOSS`, `LONG_INACTIVITY`) and computes an Integrity Score without declaring cheating.
2. **Rate Limiting & Input Sanitization**: Auth and Proctoring endpoints are protected against brute-force attacks via `express-rate-limit` and string trimming input sanitizers.
3. **Resilient AI Fallbacks**: If AI processing is offline or pending, the platform returns a graceful `"PENDING_ANALYSIS"` status without crashing candidate submissions.
