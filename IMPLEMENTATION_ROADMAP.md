# IMPLEMENTATION ROADMAP
## ExamPrep Pro — Ordered Task Execution Plan

**Document Version:** 2.0  
**Status:** Active  
**Last Updated:** 2026-07-27  

---

## Overview

This roadmap details the execution sequence. Per architectural alignment, **Backend Database & API Layer** tasks take precedence to establish real server endpoints, data persistence, and authentication before building full frontend features.

---

## Completed Phases

- [x] Phase 1 — Complete Architectural & Design Specifications
- [x] Phase 2 — Repository Bootstrap & Monorepo Setup (Client/Server skeletons compile cleanly)

---

## Phase 3 — Backend Core & Database Implementation (Next Priority)

### 3.1 Database Schema Definition & Migration
- [ ] Write full `schema.prisma` with models: User, Exam, Section, VideoQuestion, SJTQuestion, SJTOption, SJTResponse, NumQuestion, NumOption, NumResponse, SpokenQuestion, SpokenResponse, Attempt, AttemptSection, VideoResponse, SpokenResponse
- [ ] Run `npx prisma migrate dev --name init`
- [ ] Create seed script `prisma/seed.ts` (Admin user, 2 Candidates, 1 complete multi-module Exam)

### 3.2 Authentication & Security Services
- [ ] Implement `hashPassword` and `verifyPassword` using bcryptjs
- [ ] Implement JWT sign, verify, and refresh token mechanism
- [ ] Implement `authService.login` and `authService.me`
- [ ] Wire `POST /api/v1/auth/login` and `GET /api/v1/auth/me` with Zod validation
- [ ] Enforce `authenticate` and `requireAdmin` middleware

### 3.3 Candidate API Layer
- [ ] Implement `examService` & `exams.routes.ts` (`GET /api/v1/exams`, `GET /api/v1/exams/:id`)
- [ ] Implement `attemptService` & `attempts.routes.ts` (`POST /api/v1/attempts`, `GET /api/v1/attempts/:id`, section start/submit)
- [ ] Implement `questionService` & `sections.routes.ts` (`GET /api/v1/sections/:id/questions`)
- [ ] Implement `responseService` & `responses.routes.ts` (SJT, Numerical, Video, Spoken endpoints)

### 3.4 Media Handling API Layer
- [ ] Implement Multer storage pipeline for Video and Audio uploads
- [ ] Implement authenticated media file serving endpoint (`GET /api/v1/media/:filename`)

### 3.5 Admin API Layer
- [ ] Implement Exam CRUD routes (`/api/v1/admin/exams`)
- [ ] Implement Section & Question CRUD routes (`/api/v1/admin/sections`, `/api/v1/admin/questions`)
- [ ] Implement User management routes (`/api/v1/admin/users`)
- [ ] Implement Attempt & Response inspection routes (`/api/v1/admin/attempts`)

---

## Phase 4 — Exam Engine Refinement & Background Upload Queue

- [ ] Implement 11-state machine in `engineReducer.ts`
- [ ] Implement `useExamEngine` with pure reducer action dispatches
- [ ] Implement `UploadQueue` worker with exponential backoff retries
- [ ] Implement `ModuleRegistry` plugin registration system
- [ ] Implement auto-save worker and session recovery on refresh

---

## Phase 5 — Shared Design System Components

- [ ] Build UI primitive components from `DESIGN_SYSTEM.md` in `shared/components/ui/`
- [ ] Build Assessment components in `shared/components/assessment/`
- [ ] Build Media components in `shared/components/media/`

---

## Phase 6 — Candidate App & Module Renderers

- [ ] Implement Video Interview Module renderer
- [ ] Implement SJT Module renderer
- [ ] Implement Numerical Reasoning Module renderer
- [ ] Implement Spoken English Module renderer
- [ ] Connect candidate app pages with real backend APIs

---

## Phase 7 — Admin App Implementation

- [ ] Build Admin dashboard & analytics overview
- [ ] Build Exam & Section creation interfaces
- [ ] Build type-aware Question forms
- [ ] Build Candidate management screens
- [ ] Build Attempt & Media response reviewer

---

## Phase 8 — End-to-End Testing & Polish

- [ ] Run full integration test suite against real backend & database
- [ ] Validate upload queue retries under network simulation
- [ ] Cross-browser media recording test pass
- [ ] Final security audit & production build verification
