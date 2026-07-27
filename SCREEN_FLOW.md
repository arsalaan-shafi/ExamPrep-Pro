# SCREEN FLOW
## ExamPrep Pro — Navigation Maps & State Transitions

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## 1. Global Navigation Rules

- Unauthenticated users are redirected to `/login` from any route
- Authenticated candidates cannot access `/admin/*` routes (403 redirect to dashboard)
- Authenticated admins ARE allowed to access candidate assessment routes (for testing)
- Back-navigation is disabled during active assessments (browser back button intercepted)
- Refreshing mid-assessment resumes from the last saved state

---

## 2. Candidate Journey — Top-Level Flow

```
/login
  ¦
  +--? /dashboard
          ¦
          +--? /exam/:examId/consent         (if not yet consented for this exam)
          ¦       +--? /exam/:examId/instructions
          ¦               +--? /exam/:examId/module/:sectionId
          ¦                       +-- [VIDEO] /exam/:examId/module/:sectionId/device-check
          ¦                       ¦              +-- /exam/:examId/module/:sectionId/question/:questionId
          ¦                       +-- [SJT]   /exam/:examId/module/:sectionId/question/:questionId
          ¦                       +-- [NUM]   /exam/:examId/module/:sectionId/question/:questionId
          ¦                       +-- [SPK]   /exam/:examId/module/:sectionId/question/:questionId
          ¦                               +--? /exam/:examId/module/:sectionId/review
          ¦                                       +--? /exam/:examId/complete  (last module)
          ¦                                             OR
          ¦                                       /exam/:examId/module/:nextSectionId/consent  (next module)
          ¦
          +--? /exam/:examId/complete  (already completed exam — read only)
```

---

## 3. Screen Inventory

### Candidate Screens

| Route | Screen Name | Description |
|-------|------------|-------------|
| `/login` | Login | Email + password form |
| `/dashboard` | Assessment Dashboard | List of available exams |
| `/exam/:id/consent` | Module Consent | Per-module consent agreement |
| `/exam/:id/instructions` | Module Instructions | Module rules and format |
| `/exam/:id/module/:sid/device-check` | Device Check | Camera/mic test (Video only) |
| `/exam/:id/module/:sid/question/:qid` | Question Screen | Module-specific question view |
| `/exam/:id/module/:sid/review` | Review Screen | Pre-submit response summary |
| `/exam/:id/complete` | Completion Screen | Success screen, end of exam |

### Admin Screens

| Route | Screen Name | Description |
|-------|------------|-------------|
| `/admin` | Admin Dashboard | Stats overview |
| `/admin/exams` | Exam List | All exams with publish toggle |
| `/admin/exams/new` | Create Exam | Exam creation form |
| `/admin/exams/:id` | Exam Detail | Sections + questions for the exam |
| `/admin/exams/:id/sections/new` | Add Section | Section creation form |
| `/admin/exams/:id/sections/:sid/questions` | Question List | Questions per section |
| `/admin/exams/:id/sections/:sid/questions/new` | Add Question | Question creation form (type-aware) |
| `/admin/users` | User List | All candidates |
| `/admin/users/new` | Create User | Candidate creation form |
| `/admin/attempts` | Attempts List | All attempts, filterable |
| `/admin/attempts/:id` | Attempt Detail | Full response viewer for one attempt |

---

## 4. Screen State Diagrams

### 4.1 Login Screen

```
[Login Screen]
  ¦
  +-- SUBMIT (credentials valid, role = CANDIDATE) --? Dashboard
  +-- SUBMIT (credentials valid, role = ADMIN)     --? Admin Dashboard
  +-- SUBMIT (invalid credentials)                 --? Error message (same screen)
```

### 4.2 Assessment Dashboard

```
[Dashboard]
  ¦
  +-- Click exam (status = NOT_STARTED) --? Create Attempt --? Consent Screen
  +-- Click exam (status = IN_PROGRESS) --? Resume --? Last active screen
  +-- Click exam (status = COMPLETED)   --? No action (greyed out)
```

### 4.3 Consent Screen

```
[Consent Screen]
  ¦
  +-- Click "I Agree" --? Record consentedAt --? Instructions Screen
  +-- (No decline option — candidate must agree to proceed)
```

### 4.4 Instructions Screen

```
[Instructions Screen]
  ¦
  +-- Click "Begin" --? Start server-side timer --?
        IF VIDEO MODULE: Device Check Screen
        ELSE: First Question Screen
```

### 4.5 Device Check Screen (Video Module Only)

```
[Device Check]
  ¦
  +-- Permissions DENIED --? Permission Error Screen (retry option)
  +-- Stream inactive    --? Device Error (troubleshoot instructions)
  +-- All streams active --? "Continue" button enabled --? First Video Question
```

### 4.6 Video Question Screen

```
[Video Question — Prep Phase]
  ¦
  +-- Timer expires --? Auto-transition to Recording Phase
  +-- Click "Skip Prep" --? Transition to Recording Phase

[Video Question — Recording Phase]
  ¦
  +-- Timer expires --? Auto-stop recording --? Upload Phase
  +-- Click "Stop Recording" --? Stop recording --? Upload Phase

[Video Question — Upload Phase]
  ¦
  +-- Upload success --?
  ¦     IF more questions: Next question (Prep Phase)
  ¦     IF last question: Review Screen
  +-- Upload failure --? Retry button shown
```

### 4.7 SJT Question Screen

```
[SJT Question]
  ¦
  +-- Select Best + Select Worst --? Submit button enabled
  +-- Click Submit --? Save response --? Next button enabled
  +-- Click Next --?
  ¦     IF more questions: Next SJT Question
  ¦     IF last question: Review Screen
  +-- Module timer expires --? Auto-submit all --? Review Screen
```

### 4.8 Numerical Question Screen

```
[Numerical Question]
  ¦
  +-- MCQ: Select option --? Auto-save --? Navigator updates
  +-- Dropdown: Fill all blanks --? Auto-save --? Navigator updates
  +-- Click Next --?
  ¦     IF more questions: Next Question
  ¦     IF last question: Review Screen
  +-- Module timer expires --? Auto-save current --? Review Screen
```

### 4.9 Spoken English Task Screen

```
[Spoken Task — Prep Phase]
  ¦
  +-- Timer expires --? Transition to Recording Phase
  +-- (Listen & Repeat: Audio plays at end of prep phase)

[Spoken Task — Recording Phase]
  ¦
  +-- Timer expires --? Auto-stop --? Upload Phase
  +-- Click "Stop Recording" --? Upload Phase

[Upload Phase]
  ¦
  +-- Upload success --?
  ¦     IF more tasks: Next task
  ¦     IF last task: Review Screen
  +-- Upload failure --? Retry option
```

### 4.10 Review Screen

```
[Review Screen]
  ¦
  +-- Click question (SJT / Numerical) --? Navigate to that question (then return)
  +-- Click "Submit Module" --? Confirm dialog --?
  ¦     IF more modules: Next module Consent Screen
  ¦     IF last module: Completion Screen
  +-- Module timer expires during review --? Auto-submit --? Completion
```

### 4.11 Completion Screen

```
[Completion Screen]
  ¦
  +-- Click "Return to Dashboard" --? Dashboard (exam shows COMPLETED)
```

---

## 5. Error Screen States

| Error | Screen Displayed |
|-------|-----------------|
| 401 Unauthenticated | Redirect to Login |
| 403 Forbidden (candidate on admin route) | 403 Error Screen ? Dashboard link |
| 404 Not Found | 404 Error Screen ? Dashboard link |
| 500 Server Error | 500 Error Screen ? Retry link |
| Upload Failed | Inline error on upload phase with retry |
| Device Permission Denied | Device error screen with browser instructions |
| Timer Server Sync Failed | Warning banner; attempt to resync |

---

## 6. URL Structure Summary

```
/                        ? Redirect to /login or /dashboard
/login                   ? Public
/dashboard               ? Candidate protected
/exam/:examId/*          ? Candidate protected, attempt-scoped
/admin                   ? Admin protected
/admin/*                 ? Admin protected
/403                     ? Error page
/404                     ? Error page
```

---

## 7. Module Ordering & Routing

Modules within an exam are ordered by `section.order`. After completing a module:
1. System looks up the next section by order
2. If found: route to `/exam/:id/module/:nextSectionId/consent`
3. If not found (last module): route to `/exam/:id/complete`

This logic lives in the frontend routing controller, driven by the section list returned from the API.
