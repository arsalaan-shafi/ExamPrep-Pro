# EXAM ENGINE
## ExamPrep Pro — Shared Assessment Engine Specification

**Document Version:** 3.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Changelog:** v3.0 — Strict 11-phase state machine alignment (removed legacy ACTIVE state), IndexedDB upload persistence specification, 30s server timer resync protocol, sandboxed module props contract, and event logging telemetry stream.

---

## 1. Purpose & Philosophy

The Exam Engine is the central runtime that drives every assessment module.

**The Engine owns:**
- **Strict 11-Phase Lifecycle:** `LOADING` ? `CONSENT` ? `INSTRUCTIONS` ? `DEVICE_CHECK` ? `PREPARING` ? `RECORDING` ? `UPLOADING` ? `REVIEW` ? `SUBMITTING` ? `COMPLETE` (plus `ERROR`).
- **Server-Authoritative Timer & Resync:** Server timestamp origin with 30-second periodic resync to prevent client clock manipulation.
- **Persistent Upload Queue:** IndexedDB-backed media queue that survives browser refreshes and tab crashes.
- **Event Audit Logging:** Structured event stream for all candidate interactions.
- **Sandboxed Module Contract:** Strict, minimal props interface for module renderers.

---

## 2. Strict 11-Phase State Machine

```
                  +---------+
                  ¦ LOADING ¦
                  +---------+
                       ¦ data ready
                       ?
                  +---------+
             +---?¦ CONSENT ¦ ?-- (skip if already consented)
             ¦    +---------+
             ¦         ¦ consent given
             ¦         ?
             ¦    +--------------+
             ¦    ¦ INSTRUCTIONS ¦ ?-- (skip if already started)
             ¦    +--------------+
             ¦           ¦ begin
             ¦           ?
             ¦    +--------------+
             ¦    ¦ DEVICE_CHECK ¦ ?-- (VIDEO module only)
             ¦    +--------------+
             ¦           ¦ device ready
             ¦           ?
             ¦    +-----------+
             ¦    ¦ PREPARING ¦ ?-- (prep phase for video/spoken or initial question view)
             ¦    +-----------+
             ¦           ¦ prep done / start response
             ¦           ?
             ¦    +-----------+
             ¦    ¦ RECORDING ¦ ?-- (recording active / question being answered)
             ¦    +-----------+
             ¦           ¦ stop recording / response entered
             ¦           ?
             ¦    +-----------+
             ¦    ¦ UPLOADING ¦ ?-- (queued to IndexedDB & background worker)
             ¦    +-----------+
             ¦           ¦ upload complete / questions answered
             ¦           ?
             ¦    +--------+
             ¦    ¦ REVIEW ¦ ?-- (all questions answered / timer expired)
             ¦    +--------+
             ¦         ¦ confirm submit
             ¦         ?
             ¦    +------------+
             ¦    ¦ SUBMITTING ¦
             ¦    +------------+
             ¦          ¦ submit success
             ¦          ?
             ¦    +----------+
             ¦    ¦ COMPLETE ¦
             ¦    +----------+
             ¦
             +-- ERROR state reachable from any phase with recovery options
```

---

## 3. Sandboxed Module Contract (`ModuleProps`)

Modules are sandboxed renderers. They receive only scoped slices of data and strict callbacks:

```typescript
export interface ModuleProps {
  sectionId: string;
  attemptId: string;
  sectionType: SectionType;

  // Scoped Data
  currentQuestion: Question;
  questionIndex: number;
  totalQuestions: number;
  savedResponse?: SavedResponse;
  navigatorState: NavigatorEntry[];

  // Sandboxed Callbacks
  onAnswer: (questionId: string, responseData: unknown) => void;
  onNavigate: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onModuleComplete: () => void;
  onMediaRecorded?: (questionId: string, blob: Blob, mimeType: string) => Promise<void>;
}
```

---

## 4. IndexedDB Upload Queue Pipeline

```
[Recorder Component]
         ¦ (emits Blob)
         ?
[IndexedDB Storage] -- (persists blob & metadata on disk)
         ¦
         ?
[Background Worker] -- (reads from IndexedDB)
         ¦
         +-- POST /responses/video or /responses/spoken
         ¦        ¦
         ¦        +-- 200 OK --? Remove item from IndexedDB
         ¦        ¦
         ¦        +-- Error --? Increment retryCount, update IndexedDB status: 'retrying'
         ¦                           ¦
         ¦                           ?
         +---------------- Exponential Backoff Worker (2s, 4s, 8s, 16s)
```

---

## 5. Timer Authority & Periodic Resync Protocol

1. **Origin:** Server issues `startedAt` (ISO timestamp) and `timeLimitSeconds`.
2. **Client Countdown:** Calculated locally as `remaining = limit - floor((Date.now() - startedAt) / 1000)`.
3. **30-Second Resync Loop:** Every 30 seconds, client calls `GET /attempts/:id/timer-sync`.
4. **Drift Adjustment:** If `Math.abs(clientRemaining - serverRemaining) > 3s`, client timer smoothly adjusts to match server.
5. **Expiry:** At 0 seconds, server auto-locks section; client transitions to `REVIEW`.

---

## 6. Event Audit Telemetry Stream

Every candidate action emits a structured telemetry event:

```typescript
export type AssessmentEventType =
  | 'EXAM_STARTED'
  | 'SECTION_CONSENTED'
  | 'SECTION_BEGUN'
  | 'QUESTION_VIEWED'
  | 'ANSWER_SAVED'
  | 'MEDIA_RECORDED'
  | 'UPLOAD_QUEUED'
  | 'UPLOAD_FAILED'
  | 'UPLOAD_RETRIED'
  | 'UPLOAD_COMPLETED'
  | 'TIMER_RESYNCED'
  | 'TIMER_EXPIRED'
  | 'SECTION_SUBMITTED';

export interface AssessmentEvent {
  id: string;
  attemptId: string;
  sectionId?: string;
  questionId?: string;
  type: AssessmentEventType;
  payload?: Record<string, unknown>;
  timestamp: string;
}
```
