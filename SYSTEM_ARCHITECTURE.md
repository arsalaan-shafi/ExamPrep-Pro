# SYSTEM ARCHITECTURE
## ExamPrep Pro — Component Architecture, Data Flow & Security Model

**Document Version:** 3.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Changelog:** v3.0 — Strict 11-phase state machine alignment, IndexedDB upload persistence, 30s timer resync protocol, sandboxed module contract, and audit event stream.

---

## 1. Architectural Principles

1. **Strict 11-Phase State Machine:** `LOADING` ? `CONSENT` ? `INSTRUCTIONS` ? `DEVICE_CHECK` ? `PREPARING` ? `RECORDING` ? `UPLOADING` ? `REVIEW` ? `SUBMITTING` ? `COMPLETE` (plus `ERROR`). Legacy `ACTIVE` state removed.
2. **Pure Engine Reducer with Service Layer:** Reducer is a pure state transition function. Side-effects (API, persistence) are handled by services.
3. **IndexedDB Upload Persistence:** Media uploads persist to browser IndexedDB before upload, surviving page refreshes and network drops.
4. **Server Timer Authority & 30s Resync:** Server timestamp origin with periodic 30s background sync to prevent client clock manipulation.
5. **Sandboxed Module Contract:** Modules are isolated components receiving only `currentQuestion`, index, and sandboxed callbacks (`onAnswer`, `onMediaRecorded`).
6. **Audit Event Telemetry:** Interaction events emitted to an audit stream for proctoring and diagnostic review.
7. **Backend-First Implementation:** Backend Prisma schema, database migrations, auth, and Express REST APIs built and tested before candidate UI pages.

---

## 2. IndexedDB & Upload Queue Architecture

```
[Recorder Component]
        ¦ (Blob)
        ?
[IndexedDB Queue Storage] -- (persists across refreshes)
        ¦
        ?
[Upload Queue Worker]
        ¦
        +-- POST /responses/video or /responses/spoken
        ¦       ¦
        ¦       +-- 200 OK --? Remove from IndexedDB --? Dispatch UPLOAD_COMPLETED
        ¦       ¦
        ¦       +-- Network/Server Error --? Status: 'retrying' (2s, 4s, 8s, 16s backoff)
```

---

## 3. Server-Authoritative Timer Resync Protocol

```
Client Engine                         Server API
    ¦                                     ¦
    +- Initial start --------------------?¦
    ¦?- startedAt, timeLimitSeconds ------¦
    ¦                                     ¦
    +- Local countdown (1s tick)          ¦
    ¦                                     ¦
    +- Every 30s: GET /timer-sync -------?¦
    ¦?- serverTime, serverRemaining ------¦
    ¦                                     ¦
    +- Adjust drift if |diff| > 3s        ¦
    +- At 0s ----------------------------?¦ Auto-lock section
```

---

## 4. Layered Security & Auth Architecture

```
Client --? Access Token (JWT Bearer) --? Express Middleware (authenticate)
   ¦                                             ¦
   +- Expired --? Refresh Token Request ----------+- Re-issue Token
   ¦                                             ¦
   +------------? Role Guard (requireAdmin) -----+- Check user.role === 'ADMIN'
                                                 ¦
                                                 +- Resource Permission Guard (check ownership)
```
