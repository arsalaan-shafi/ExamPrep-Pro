# MASTER PLAN
## ExamPrep Pro — Private Assessment Platform

**Document Version:** 2.0  
**Status:** Active  
**Last Updated:** 2026-07-27  
**Owner:** Platform Architecture Team  
**Changelog:** v2.0 — Exam Engine, Design System, and Candidate/Admin app split added

---

## 1. Project Overview

ExamPrep Pro is a private, full-stack, multi-module assessment platform built to replicate the experience of modern enterprise pre-employment assessments. It consists of four distinct assessment modules — Video Interview, Situational Judgment Test, Numerical Reasoning, and Spoken English — all powered by a single shared **Exam Engine** that manages timers, navigation, progress saving, and module lifecycle.

---

## 2. Strategic Objectives

| # | Objective |
|---|-----------|
| 1 | Faithfully replicate the candidate experience of a professional pre-employment assessment |
| 2 | Build a modular, maintainable codebase with clear separation of concerns |
| 3 | Ensure all content is original and platform-independent |
| 4 | Deliver a secure, private platform suitable for controlled use |
| 5 | Design for extensibility — new modules require only a renderer component + registry entry |
| 6 | Separate candidate and admin concerns into independent applications sharing a common library |

---

## 3. Three Core Architectural Decisions

### 3.1 The Exam Engine
All four modules plug into a single shared engine. The engine owns:
- Module lifecycle (loading ? consent ? instructions ? active ? review ? submit)
- Timer management (server-authoritative, resume-capable)
- Question navigation state
- Auto-save orchestration
- Phase transitions and error recovery

Modules are pure renderers. They receive questions and state from the engine, and emit response events back to it. They do not manage timers, saving, or navigation independently.

> Full specification: **EXAM_ENGINE.md**

### 3.2 The Design System
All UI is built from a single set of design primitives defined before any pages are built. The design system covers: color tokens, typography scale, spacing system, 18 component specifications, icon vocabulary, layout patterns, motion tokens, and accessibility baseline.

Primitive components live in `shared/components/ui/`. They are consumed by both apps. No page is built without using only these primitives.

> Full specification: **DESIGN_SYSTEM.md**

### 3.3 Candidate / Admin App Split
The frontend is a monorepo with two independent SPAs sharing a common library:

```
client/
+-- apps/
¦   +-- candidate/    ? Assessment experience
¦   +-- admin/        ? Management interface
+-- shared/           ? Components, hooks, services, types, utils
```

Each app is independently buildable and deployable. The shared library is never deployed independently.

> Full specification: **PROJECT_STRUCTURE.md** and **SYSTEM_ARCHITECTURE.md**

---

## 4. Platform Architecture (High Level)

```
+---------------------------------------------------------------------+
¦                        FRONTEND MONOREPO                             ¦
¦                                                                      ¦
¦  +-------------------------+   +-------------------------+         ¦
¦  ¦    apps/candidate        ¦   ¦      apps/admin          ¦         ¦
¦  ¦  (Assessment SPA)        ¦   ¦   (Management SPA)       ¦         ¦
¦  +-------------------------+   +-------------------------+         ¦
¦               ¦                             ¦                        ¦
¦  +------------?-----------------------------?--------------+       ¦
¦  ¦                     shared/                              ¦       ¦
¦  ¦   components/ hooks/ services/ types/ utils/             ¦       ¦
¦  +----------------------------------------------------------+       ¦
+---------------------------------------------------------------------+
                                 ¦ HTTPS / REST API
+--------------------------------?------------------------------------+
¦                         EXPRESS SERVER                               ¦
¦   Authenticate ? Route ? Service ? Prisma ORM ? PostgreSQL          ¦
¦   Multer (file uploads) ? /uploads/ (video + audio)                  ¦
+---------------------------------------------------------------------+
```

---

## 5. Exam Engine Architecture

```
ExamEngine (state machine)
¦
+-- Phase: LOADING        ? fetch attempt, section, questions
+-- Phase: CONSENT        ? render ConsentPage
+-- Phase: INSTRUCTIONS   ? render InstructionsPage
+-- Phase: DEVICE_CHECK   ? render DeviceCheckPage (VIDEO only)
+-- Phase: ACTIVE         ? render ModuleLoader
¦                              +-- <VideoModule>
¦                              +-- <SJTModule>
¦                              +-- <NumericalModule>
¦                              +-- <SpokenModule>
+-- Phase: REVIEW         ? render ReviewScreen
+-- Phase: SUBMITTING     ? lock section, POST submit
+-- Phase: COMPLETE       ? navigate to next section or /exam/:id/complete
```

All four modules conform to the same `ModuleProps` interface. Adding a fifth module requires one renderer component and one registry entry.

---

## 6. Development Phases

### Phase 1 — Documentation ?
All 18 documents complete (15 original + 3 architecture).

### Phase 2 — Project Setup & Infrastructure
- Initialize client workspace monorepo
- Scaffold `apps/candidate`, `apps/admin`, `shared/`
- Configure Vite, TailwindCSS, path aliases, ESLint, Prettier
- Initialize server with Express, Prisma, PostgreSQL

### Phase 3 — Design System
- Implement all 18 component specifications from DESIGN_SYSTEM.md
- Configure TailwindCSS with full token set
- Build and test each component in isolation
- No pages built until component library is complete

### Phase 4 — Authentication & Assessment Shell
- JWT login for both apps
- AuthProvider, route guards
- Candidate dashboard
- Admin dashboard shell
- Shared layout components (Header, Sidebar)

### Phase 5 — Exam Engine
- `engineTypes.ts`, `engineReducer.ts`
- `useExamEngine.ts` hook
- `ExamEngine.tsx` component (phase rendering)
- `ModuleLoader.tsx` + `moduleRegistry.ts`
- End-to-end engine tests (reducer + hook)

### Phase 6 — Module 1: Video Interview
- VideoModule renderer
- Device check flow
- useVideoRecorder, useVideoUpload hooks
- WebcamPreview, Recorder components
- Server: video upload endpoint + media serving

### Phase 7 — Module 2: SJT
- SJTModule renderer
- BestWorstPicker component
- Server: SJT response endpoint

### Phase 8 — Module 3: Numerical Reasoning
- NumericalModule renderer
- MCQQuestion, DropdownQuestion, DataTable components
- Server: numerical response endpoint

### Phase 9 — Module 4: Spoken English
- SpokenModule renderer
- All four task type components
- useAudioRecorder, useWaveform, WaveformVisualizer
- AudioPlayer component
- Server: audio upload endpoint

### Phase 10 — Admin Panel
- Exam, section, and question management (all types)
- User management
- Attempts viewer with media playback

### Phase 11 — Integration & Polish
- End-to-end flow tests across all modules
- Timer expiry, disconnect recovery, cross-browser testing
- Error boundaries, empty states, loading skeletons

### Phase 12 — Deployment
- Production environment configuration
- Database migration on production
- Smoke test

---

## 7. Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Engine pattern | Shared Exam Engine | Eliminates duplication; one timer, one nav, one save system |
| Frontend structure | Monorepo (candidate + admin + shared) | Clean separation; shared code without duplication |
| Design system | Build primitives first | UI consistency guaranteed; pages assembled from known components |
| Frontend framework | React + TypeScript + Vite | Industry standard; strong type safety |
| Styling | TailwindCSS with custom tokens | Utility-first; tokens are the single source of truth |
| Backend | Node.js + Express | Lightweight; shares TS ecosystem with frontend |
| ORM | Prisma | Type-safe; migration management; Prisma Studio |
| Database | PostgreSQL | Relational; JSON column support; battle-tested |
| Auth | JWT | Stateless; standard; short expiry |
| Media | Browser MediaRecorder API | No external dependencies; browser-native |

---

## 8. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Engine state machine complexity | Medium | High | Exhaustive unit tests on reducer; typed actions |
| MediaRecorder browser compatibility | Medium | High | Runtime MIME detection; browser test matrix |
| Large video upload failures | Medium | High | Chunked or retry-capable upload with progress |
| Timer client/server drift | Medium | Medium | Server-authoritative startedAt; remaining computed from server data |
| JWT token theft (localStorage) | Low | High | Short expiry; Phase 2 HttpOnly cookie migration |
| Data loss on disconnect | Medium | High | Auto-save per response; resume from lastQuestionIndex |
| Admin data exposure | Low | Critical | requireAdmin middleware on all /admin/* routes; ownership checks in service layer |

---

## 9. Definition of Done

A feature is considered complete when:
1. All functional requirements from PRODUCT_REQUIREMENTS.md are implemented
2. The feature integrates correctly with the Exam Engine (if assessment-facing)
3. Progress save/resume is verified
4. The UI uses only components from the Design System
5. Admin can manage all relevant data
6. Engine reducer has test coverage for this feature's actions
7. No TypeScript errors or ESLint warnings

---

## 10. Document Index

| Document | Version | Purpose |
|----------|---------|---------|
| PRODUCT_REQUIREMENTS.md | 1.0 | Functional and non-functional requirements |
| **MASTER_PLAN.md** | **2.0** | This document — strategy, architecture, phases |
| PROJECT_RULES.md | 1.0 | Coding conventions and standards |
| IMPLEMENTATION_ROADMAP.md | 1.0 | Task-level execution checklist |
| FEATURE_BREAKDOWN.md | 1.0 | Feature-by-feature detailed specification |
| MODULE_SPECIFICATIONS.md | 1.0 | Per-module behavior and rules |
| SCREEN_FLOW.md | 1.0 | Navigation maps and state transitions |
| DATABASE_OVERVIEW.md | 1.0 | Schema design and entity relationships |
| API_OVERVIEW.md | 1.0 | All API endpoints and contracts |
| UI_OVERVIEW.md | 1.0 | *(Superseded by DESIGN_SYSTEM.md for component specs)* |
| **PROJECT_STRUCTURE.md** | **2.0** | Updated folder structure (monorepo) |
| TECHNICAL_DECISIONS.md | 1.0 | Architectural decision records (ADRs) |
| SECURITY_OVERVIEW.md | 1.0 | Security model and threat mitigations |
| TESTING_STRATEGY.md | 1.0 | Testing approach and coverage targets |
| DEVELOPMENT_PHASES.md | 1.0 | Phased execution plan |
| **SYSTEM_ARCHITECTURE.md** | **1.0** | NEW — Component and data-flow diagrams |
| **DESIGN_SYSTEM.md** | **1.0** | NEW — Complete UI component library specification |
| **EXAM_ENGINE.md** | **1.0** | NEW — Shared engine specification |
