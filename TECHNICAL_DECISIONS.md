# TECHNICAL DECISIONS
## ExamPrep Pro — Architectural Decision Records (ADRs)

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## ADR Format

Each decision is recorded with:
- **Context:** Why this decision was needed
- **Decision:** What was chosen
- **Rationale:** Why it was chosen over alternatives
- **Trade-offs:** Known downsides accepted
- **Status:** Approved / Superseded

---

## ADR-001: Frontend Framework — React + TypeScript

**Context:** Need a UI framework for building a complex, stateful assessment SPA with media capture, timers, and real-time feedback.

**Decision:** React 18 with TypeScript, bundled via Vite.

**Rationale:**
- React's component model is well-suited for the modular, phase-based UI of each assessment module
- TypeScript provides compile-time safety critical for complex state machines (recording phases, timer states)
- Vite offers the fastest development iteration with HMR and modern ESM
- Largest ecosystem for third-party integrations if needed later

**Alternatives Considered:**
- Vue 3: Excellent framework, smaller ecosystem for media/recording hooks
- SvelteKit: Smaller bundle, but less team familiarity and fewer media examples
- Next.js: SSR adds complexity not needed for a private SPA

**Trade-offs:**
- React's verbose boilerplate compared to Vue
- No SSR (not needed for this use case)

**Status:** Approved

---

## ADR-002: Styling — TailwindCSS

**Context:** Need a consistent, maintainable design system that allows rapid iteration.

**Decision:** TailwindCSS with a custom design token configuration.

**Rationale:**
- Utility-first approach eliminates dead CSS and style drift between components
- Design tokens (colors, spacing) configured in `tailwind.config.ts` create a single source of truth
- No context switching between CSS files and JSX
- Excellent developer experience for layout work

**Alternatives Considered:**
- CSS Modules: More isolated but more verbose; no shared token system without extra setup
- Styled Components: Runtime overhead, larger bundle
- Vanilla CSS: Maximum control but no design system discipline out of the box

**Trade-offs:**
- Verbose classnames in JSX
- Requires discipline to avoid one-off arbitrary values

**Status:** Approved

---

## ADR-003: Backend Framework — Node.js + Express

**Context:** Need a backend server to handle authentication, data persistence, and file uploads.

**Decision:** Node.js with Express.js.

**Rationale:**
- Shared language (TypeScript) across frontend and backend reduces context switching
- Express is minimal and well-understood, giving full control over middleware stack
- Large ecosystem of mature packages (multer, jsonwebtoken, bcrypt, zod)
- Sufficient for the scale of a private assessment platform

**Alternatives Considered:**
- NestJS: Excellent structure but adds considerable boilerplate and learning curve
- Fastify: Faster performance, but Express has deeper community resources
- Next.js API routes: Tight coupling of frontend and backend in one project

**Trade-offs:**
- Express is un-opinionated — requires enforcing structure via project conventions
- No built-in DI container (use service layer pattern instead)

**Status:** Approved

---

## ADR-004: ORM — Prisma

**Context:** Need type-safe database access with migration management.

**Decision:** Prisma ORM with PostgreSQL.

**Rationale:**
- Generated TypeScript types from schema provide end-to-end type safety
- Prisma Migrate handles all schema changes with rollback support
- Prisma Studio provides a convenient GUI for development database inspection
- `include` and `select` make it easy to avoid N+1 queries

**Alternatives Considered:**
- TypeORM: Mature but complex, decorator-heavy syntax
- Drizzle: Newer, lighter, but less mature migration tooling
- Knex (query builder): More control but no type generation

**Trade-offs:**
- Prisma's generated client can be slower than raw SQL for complex queries
- Schema changes require regenerating the client

**Status:** Approved

---

## ADR-005: Database — PostgreSQL

**Context:** Need a reliable relational database for structured assessment data.

**Decision:** PostgreSQL.

**Rationale:**
- Strong ACID compliance for critical data (attempts, responses)
- Native JSON column support for flexible data (table data in numerical questions)
- Excellent Prisma support with full feature parity
- Battle-tested for private/small-scale deployments

**Alternatives Considered:**
- MySQL: Equally valid, PostgreSQL preferred for JSON support and standards compliance
- SQLite: Suitable for development but not ideal for concurrent writes in production
- MongoDB: Unstructured data not needed; relational model fits assessment data perfectly

**Trade-offs:**
- Requires running a PostgreSQL instance (vs SQLite file-based)

**Status:** Approved

---

## ADR-006: Authentication — JWT (Stateless)

**Context:** Need a secure authentication mechanism for candidates and admin.

**Decision:** JWT (JSON Web Tokens) stored in localStorage, sent as Bearer tokens.

**Rationale:**
- Stateless — no server-side session storage needed
- Easy to implement with `jsonwebtoken` library
- Token payload carries user ID and role, reducing database calls per request
- Works well with SPA (no cookie-based CSRF concerns in this private context)

**Alternatives Considered:**
- Session + Cookie: Requires server-side session store; adds complexity
- HttpOnly Cookie with JWT: More secure against XSS, but requires CSRF protection; deferred to Phase 2 hardening
- Passport.js: Abstraction layer that adds indirection without significant benefit at this scale

**Trade-offs:**
- localStorage is accessible to JavaScript (XSS risk) — acceptable for Phase 1 private use
- No revocation without a token blocklist (Phase 2 consideration)

**Status:** Approved (Phase 2: evaluate HttpOnly cookie migration)

---

## ADR-007: Media Capture — Browser MediaRecorder API

**Context:** Need to capture audio and video from candidate devices for interview and spoken tasks.

**Decision:** Browser-native MediaRecorder API via `navigator.mediaDevices.getUserMedia`.

**Rationale:**
- No external library required — built into modern browsers
- Supports audio-only and audio+video streams with separate constraints
- Produces Blobs directly uploadable via FormData
- Widely supported in Chrome, Firefox, Edge, and Safari (with caveats)

**Alternatives Considered:**
- RecordRTC (library): Wrapper around MediaRecorder with broader compatibility; deferred unless native API has issues
- WebRTC (full): Overkill for recording without live streaming

**Known Caveats:**
- MIME type support varies by browser (`audio/webm` on Chrome, `audio/ogg` on Firefox)
- Safari requires `audio/mp4` fallback
- Solution: Runtime MIME type detection with `MediaRecorder.isTypeSupported()`

**Trade-offs:**
- Browser compatibility requires explicit feature detection and fallback handling

**Status:** Approved

---

## ADR-008: File Upload — Multer (Multipart Form Data)

**Context:** Need to receive and store video and audio files from the browser.

**Decision:** Multer middleware for Express to handle `multipart/form-data` uploads.

**Rationale:**
- Standard solution for Express file uploads
- Configurable file size limits and MIME type filtering
- Files saved to local disk (`uploads/` directory) in Phase 1

**Alternatives Considered:**
- Busboy (direct): Lower level, more code required
- S3 Direct Upload: Excellent for production scale, adds AWS dependency not needed in Phase 1
- Base64 in JSON: Inefficient and not suitable for large media files

**Trade-offs:**
- Local disk storage is not horizontally scalable (acceptable for Phase 1 private use)
- Production migration to object storage (S3, GCS) recommended for Phase 3+

**Status:** Approved (local storage, Phase 2: evaluate object storage)

---

## ADR-009: Server-Authoritative Timer

**Context:** Assessment timers must be tamper-proof and survive browser refresh.

**Decision:** Store `startedAt` (DateTime) and `timeLimitSeconds` server-side in `AttemptSection`. Remaining time is computed by the client using server data.

**Rationale:**
- Client-side only timers are trivially manipulated (pause JS, edit localStorage)
- Server stores when the timer started; remaining time = `limit - (now - startedAt)`
- On resume, client fetches remaining time from server and re-initializes timer
- Auto-submit is triggered by the client but confirmed by the server (time check)

**Trade-offs:**
- Clock drift between client and server (mitigated by using server time for `startedAt`)
- Auto-submit on timer expiry is client-initiated; server validates the timestamp

**Status:** Approved

---

## ADR-010: State Management — React Query + Local useState

**Context:** Need to manage server data, loading/error states, and local UI state efficiently.

**Decision:**
- **Server state** (API data, caching, refetching): TanStack Query (React Query)
- **Local UI state** (phase machine, selection, form): `useState` / `useReducer`
- **Global auth state**: React Context

**Rationale:**
- React Query eliminates manual loading/error state management for API calls
- Caching means question data is not re-fetched on every render
- Local state is simpler and more performant than a global state store for component-level state
- No Redux complexity for a single-user private platform

**Alternatives Considered:**
- Redux Toolkit: Overkill for this scale; adds significant boilerplate
- Zustand: Good alternative; React Query + local state preferred for separation of concerns
- SWR: Similar to React Query; TanStack Query has richer features (mutations, optimistic updates)

**Status:** Approved

---

## ADR-011: Form Validation — React Hook Form + Zod

**Context:** Need validated forms on the frontend (login, admin create forms).

**Decision:** React Hook Form for form state management, Zod for schema validation.

**Rationale:**
- React Hook Form is performant (uncontrolled inputs, minimal re-renders)
- Zod schemas can be shared between frontend validation and backend validation (same schema definition language)
- First-class TypeScript support with inferred types from Zod schemas

**Status:** Approved

---

## ADR-012: Routing — React Router v6

**Context:** Need SPA routing with protected routes, nested layouts, and module-level navigation.

**Decision:** React Router v6 with nested route trees.

**Rationale:**
- Industry standard for React SPA routing
- Nested routes support the shared layout (header + navigator) wrapping question pages
- `<Outlet>` pattern cleanly separates layout from page content
- Programmatic navigation (`useNavigate`) works well for timer-driven transitions

**Status:** Approved

---

## ADR-013: Input Validation on Backend — Zod

**Context:** Need to validate all API request bodies and params server-side.

**Decision:** Zod schemas applied via a `validateBody` middleware.

**Rationale:**
- Same validation library used on frontend — schemas potentially shareable
- Type-safe after validation (narrowed types)
- Descriptive error messages for debugging

**Status:** Approved
