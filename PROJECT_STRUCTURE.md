# PROJECT STRUCTURE
## ExamPrep Pro — Folder & File Organization

**Document Version:** 2.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Changelog:** v2.0 — Monorepo with candidate/admin app split + shared library

---

## 1. Monorepo Root

```
examprep-pro/
+-- client/                    # Frontend monorepo (candidate + admin + shared)
+-- server/                    # Node.js/Express backend
+-- .gitignore
+-- README.md
```

---

## 2. Client Monorepo Structure

The frontend is a Vite workspace monorepo. Two independent apps share a common library.

```
client/
+-- apps/
¦   +-- candidate/             # Candidate assessment SPA
¦   +-- admin/                 # Admin management SPA
¦
+-- shared/                    # Shared library (not an app, not independently built)
¦   +-- components/
¦   +-- hooks/
¦   +-- services/
¦   +-- types/
¦   +-- utils/
¦
+-- package.json               # Workspace root
+-- tsconfig.base.json         # Shared TS config extended by both apps
```

---

## 3. Candidate App (`apps/candidate/`)

```
apps/candidate/
+-- src/
¦   +-- main.tsx                       # Entry point
¦   +-- App.tsx                        # Root: AuthProvider + Router
¦   ¦
¦   +-- router/
¦   ¦   +-- index.tsx                  # Route tree
¦   ¦   +-- ProtectedRoute.tsx         # Redirect to /login if no token
¦   ¦   +-- ExamRoute.tsx             # Validate attempt ownership + section access
¦   ¦
¦   +-- pages/
¦   ¦   +-- LoginPage.tsx
¦   ¦   +-- DashboardPage.tsx
¦   ¦   +-- CompletionPage.tsx
¦   ¦   +-- exam/
¦   ¦       +-- ConsentPage.tsx        # Rendered by engine (phase = CONSENT)
¦   ¦       +-- InstructionsPage.tsx   # Rendered by engine (phase = INSTRUCTIONS)
¦   ¦       +-- ModulePage.tsx         # ExamEngine entry point
¦   ¦
¦   +-- engine/                        # Exam Engine (see EXAM_ENGINE.md)
¦   ¦   +-- ExamEngine.tsx             # Root engine component
¦   ¦   +-- ModuleLoader.tsx           # Resolves module from registry
¦   ¦   +-- moduleRegistry.ts          # SectionType ? Component map
¦   ¦   +-- engineReducer.ts           # Pure state reducer
¦   ¦   +-- engineTypes.ts             # EngineState, EngineAction, EnginePhase
¦   ¦   +-- useExamEngine.ts           # Primary hook: returns state + actions
¦   ¦
¦   +-- modules/                       # Module renderers — conform to ModuleProps
¦       +-- VideoModule.tsx
¦       +-- SJTModule.tsx
¦       +-- NumericalModule.tsx
¦       +-- SpokenModule.tsx
¦
+-- index.html
+-- vite.config.ts
+-- tsconfig.json
+-- .env.example
```

---

## 4. Admin App (`apps/admin/`)

```
apps/admin/
+-- src/
¦   +-- main.tsx
¦   +-- App.tsx
¦   ¦
¦   +-- router/
¦   ¦   +-- index.tsx
¦   ¦   +-- AdminRoute.tsx             # Redirect if role !== ADMIN
¦   ¦   +-- AdminLayout.tsx            # Sidebar + header shell
¦   ¦
¦   +-- pages/
¦       +-- AdminDashboardPage.tsx
¦       ¦
¦       +-- exams/
¦       ¦   +-- ExamListPage.tsx
¦       ¦   +-- ExamDetailPage.tsx
¦       ¦   +-- ExamFormPage.tsx
¦       ¦
¦       +-- questions/
¦       ¦   +-- QuestionListPage.tsx
¦       ¦   +-- question-forms/
¦       ¦       +-- VideoQuestionForm.tsx
¦       ¦       +-- SJTQuestionForm.tsx
¦       ¦       +-- NumericalQuestionForm.tsx
¦       ¦       +-- SpokenQuestionForm.tsx
¦       ¦
¦       +-- users/
¦       ¦   +-- UserListPage.tsx
¦       ¦   +-- UserFormPage.tsx
¦       ¦
¦       +-- attempts/
¦           +-- AttemptListPage.tsx
¦           +-- AttemptDetailPage.tsx
¦
+-- index.html
+-- vite.config.ts
+-- tsconfig.json
+-- .env.example
```

---

## 5. Shared Library (`shared/`)

All exports from this library are available to both `apps/candidate` and `apps/admin` via TypeScript path alias `@shared/`.

```
shared/
+-- components/
¦   ¦
¦   +-- ui/                            # Design system primitives (see DESIGN_SYSTEM.md)
¦   ¦   +-- Button.tsx
¦   ¦   +-- Card.tsx
¦   ¦   +-- Modal.tsx
¦   ¦   +-- Badge.tsx
¦   ¦   +-- Input.tsx
¦   ¦   +-- Select.tsx
¦   ¦   +-- Loader.tsx
¦   ¦   +-- Toast.tsx
¦   ¦   +-- index.ts                   # Barrel export
¦   ¦
¦   +-- assessment/                    # Assessment-specific components
¦   ¦   +-- AssessmentHeader.tsx
¦   ¦   +-- AssessmentSidebar.tsx
¦   ¦   +-- CountdownTimer.tsx
¦   ¦   +-- QuestionNavigator.tsx
¦   ¦   +-- QuestionCard.tsx
¦   ¦   +-- ProgressBar.tsx
¦   ¦   +-- index.ts
¦   ¦
¦   +-- media/                         # Media recording + playback components
¦       +-- WebcamPreview.tsx
¦       +-- WaveformVisualizer.tsx
¦       +-- Recorder.tsx
¦       +-- AudioPlayer.tsx
¦       +-- index.ts
¦
+-- hooks/
¦   +-- useAuth.ts                     # Auth context consumer
¦   +-- useTimer.ts                    # Countdown timer with server-sync
¦   +-- useToast.ts                    # Toast notification system
¦   +-- useMediaPermissions.ts         # camera/mic permission state machine
¦   +-- useVideoRecorder.ts            # MediaRecorder (video + audio)
¦   +-- useAudioRecorder.ts            # MediaRecorder (audio only)
¦   +-- useWaveform.ts                 # AnalyserNode ? canvas data
¦   +-- useVideoUpload.ts              # FormData upload with progress
¦   +-- useAudioUpload.ts              # FormData upload with progress
¦
+-- services/                          # API client layer (used by both apps)
¦   +-- client.ts                      # Axios instance + JWT interceptor
¦   +-- auth.service.ts
¦   +-- exams.service.ts
¦   +-- attempts.service.ts
¦   +-- questions.service.ts
¦   +-- responses.service.ts
¦   +-- admin.service.ts
¦
+-- types/
¦   +-- auth.types.ts
¦   +-- exam.types.ts
¦   +-- attempt.types.ts
¦   +-- question.types.ts
¦   +-- response.types.ts
¦   +-- engine.types.ts                # ModuleProps, NavigatorEntry, etc.
¦   +-- api.types.ts                   # Response envelopes
¦
+-- utils/
    +-- formatTime.ts                  # seconds ? "MM:SS"
    +-- calculateRemaining.ts          # ISO startedAt + duration ? remaining seconds
    +-- mediaUtils.ts                  # MIME type detection for MediaRecorder
    +-- cn.ts                          # TailwindCSS class merging (clsx + twMerge)
```

---

## 6. Server Structure (`server/`)

```
server/
+-- src/
¦   +-- index.ts                       # Server startup
¦   +-- app.ts                         # Express app factory
¦   ¦
¦   +-- config/
¦   ¦   +-- env.ts                     # Zod-validated environment config
¦   ¦   +-- multer.ts                  # Multer configuration (video + audio)
¦   ¦
¦   +-- routes/
¦   ¦   +-- index.ts                   # Mount all routers to /api/v1
¦   ¦   +-- auth.routes.ts
¦   ¦   +-- exams.routes.ts
¦   ¦   +-- attempts.routes.ts
¦   ¦   +-- sections.routes.ts
¦   ¦   +-- responses.routes.ts
¦   ¦   +-- media.routes.ts
¦   ¦   +-- admin/
¦   ¦       +-- index.routes.ts        # Mounts all admin sub-routers
¦   ¦       +-- adminExams.routes.ts
¦   ¦       +-- adminSections.routes.ts
¦   ¦       +-- adminQuestions.routes.ts
¦   ¦       +-- adminUsers.routes.ts
¦   ¦       +-- adminAttempts.routes.ts
¦   ¦
¦   +-- services/
¦   ¦   +-- auth.service.ts
¦   ¦   +-- exam.service.ts
¦   ¦   +-- attempt.service.ts
¦   ¦   +-- section.service.ts
¦   ¦   +-- question.service.ts
¦   ¦   +-- response.service.ts
¦   ¦   +-- user.service.ts
¦   ¦   +-- media.service.ts
¦   ¦
¦   +-- middleware/
¦   ¦   +-- authenticate.ts            # JWT verify ? req.user
¦   ¦   +-- requireAdmin.ts            # role === ADMIN guard
¦   ¦   +-- validateBody.ts            # Zod schema middleware
¦   ¦   +-- errorHandler.ts            # Global error handler
¦   ¦
¦   +-- validators/
¦   ¦   +-- auth.validators.ts
¦   ¦   +-- exam.validators.ts
¦   ¦   +-- attempt.validators.ts
¦   ¦   +-- question.validators.ts
¦   ¦   +-- response.validators.ts
¦   ¦
¦   +-- types/
¦   ¦   +-- express.d.ts               # Augment Express Request
¦   ¦   +-- domain.types.ts
¦   ¦
¦   +-- utils/
¦       +-- logger.ts
¦       +-- hashPassword.ts
¦       +-- jwtUtils.ts
¦
+-- prisma/
¦   +-- schema.prisma
¦   +-- migrations/
¦   +-- seed.ts
¦
+-- uploads/
¦   +-- video/
¦   +-- audio/
¦
+-- tsconfig.json
+-- package.json
+-- .env.example
```

---

## 7. Path Alias Configuration

Each app's `vite.config.ts` and `tsconfig.json` define:

```typescript
// apps/candidate/vite.config.ts and apps/admin/vite.config.ts
resolve: {
  alias: {
    '@/':       path.resolve(__dirname, 'src/'),
    '@shared/': path.resolve(__dirname, '../../shared/'),
  }
}
```

**Usage:**
```typescript
// In candidate or admin app:
import { Button } from '@shared/components/ui/Button';
import { useTimer } from '@shared/hooks/useTimer';
import { attemptService } from '@shared/services/attempts.service';
```

---

## 8. Environment Variables

### `apps/candidate/.env`
```
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

### `apps/admin/.env`
```
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

### `server/.env`
```
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/examprep
JWT_SECRET=change-this-to-a-long-random-string
JWT_EXPIRES_IN=8h
UPLOAD_DIR=./uploads
MAX_VIDEO_SIZE_MB=100
MAX_AUDIO_SIZE_MB=50
```

---

## 9. Naming Conventions Summary

| Item | Convention | Example |
|------|-----------|---------|
| React components | PascalCase `.tsx` | `QuestionNavigator.tsx` |
| Engine components | PascalCase `.tsx` | `ExamEngine.tsx` |
| Module renderers | PascalCase + `Module` | `SJTModule.tsx` |
| Hooks | camelCase + `use` prefix `.ts` | `useExamEngine.ts` |
| Pages | PascalCase + `Page` suffix | `DashboardPage.tsx` |
| Services | camelCase `.service.ts` | `attempts.service.ts` |
| API route files | camelCase `.routes.ts` | `auth.routes.ts` |
| Validators | camelCase `.validators.ts` | `response.validators.ts` |
| Types files | camelCase `.types.ts` | `engine.types.ts` |
| Constants | UPPER_SNAKE_CASE | `MAX_RECORDING_SIZE` |
| Prisma models | PascalCase | `AttemptSection` |
| DB columns | camelCase | `timeLimitSeconds` |
| Barrel exports | `index.ts` | `shared/components/ui/index.ts` |
