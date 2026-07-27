# PROJECT RULES
## ExamPrep Pro — Development Standards & Conventions

**Document Version:** 1.0  
**Status:** Enforced  
**Last Updated:** 2026-07-27  

---

## 1. General Principles

1. **Clarity over cleverness.** Write code that a senior developer can understand in 30 seconds.
2. **Single responsibility.** Every function, component, and module does exactly one thing.
3. **No magic.** Avoid implicit behavior. Be explicit about state, side effects, and data flow.
4. **Fail loudly in development, gracefully in production.** Use assertions and strict types locally. Show user-friendly errors in prod.
5. **No dead code.** Do not commit commented-out code blocks or unused imports.
6. **Document the why, not the what.** Comments explain rationale. The code explains what.

---

## 2. TypeScript Rules

- `strict` mode enabled at all times
- No use of `any` — use `unknown` and narrow with type guards
- All function parameters and return types must be explicitly typed
- No implicit returns from functions with a return type
- Use `interface` for object shapes; use `type` for unions, intersections, and aliases
- All API response types must be defined in a shared `types/` directory
- Enums are preferred for fixed value sets (e.g., module type, question type, attempt status)

---

## 3. React Rules

- Functional components only — no class components
- One component per file
- Component files use PascalCase: `VideoQuestion.tsx`
- All non-trivial components must have explicit prop types defined above the component
- No logic inside JSX — extract into variables or helper functions
- Hooks must follow the Rules of Hooks strictly
- Custom hooks live in `hooks/` and are named `use<Feature>.ts`
- No direct `document` or `window` manipulation inside components — abstract into hooks or utilities
- Context is used only for truly global state (auth, theme). Use local state or prop drilling for component-level state.
- No inline styles — use TailwindCSS classes only
- All timers (`setTimeout`, `setInterval`) must be cleared in cleanup functions

---

## 4. File & Folder Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| React components | PascalCase | `TimerDisplay.tsx` |
| Hooks | camelCase with `use` prefix | `useRecorder.ts` |
| Utilities | camelCase | `formatTime.ts` |
| Pages | PascalCase | `SJTPage.tsx` |
| API route files | kebab-case | `video-responses.ts` |
| Constants | UPPER_SNAKE_CASE | `MAX_RECORDING_SIZE` |
| Type files | camelCase | `examTypes.ts` |
| Prisma models | PascalCase | `User`, `Attempt` |

---

## 5. API Design Rules

- All API routes are versioned: `/api/v1/...`
- Routes are named as plural nouns: `/api/v1/exams`, `/api/v1/users`
- HTTP methods used semantically: GET (read), POST (create), PUT (full update), PATCH (partial update), DELETE
- All responses follow a standard envelope:
  ```json
  { "success": true, "data": { ... } }
  { "success": false, "error": "Human-readable message", "code": "ERROR_CODE" }
  ```
- Authentication is required on all routes except `POST /api/v1/auth/login`
- Admin routes are prefixed `/api/v1/admin/...` and protected by admin role middleware
- File uploads use `multipart/form-data`
- No business logic in route handlers — delegate to service functions

---

## 6. Database Rules

- All schema changes go through Prisma migrations — no manual SQL
- Every table must have: `id` (UUID), `createdAt`, `updatedAt`
- Foreign keys must use named relations in Prisma schema
- Soft deletes (`deletedAt`) are used for users and exams
- No raw SQL queries unless performance demands it, and must be reviewed
- Seed files live in `prisma/seed.ts`

---

## 7. State Management Rules

- Server state (API data) managed via React Query (TanStack Query)
- Local UI state managed with `useState` and `useReducer`
- No Redux or Zustand unless complexity explicitly demands it
- Form state managed with React Hook Form
- Timer state is initialized from server-provided values — not from local clock

---

## 8. Error Handling Rules

- All async functions use try/catch
- Errors bubble up to an error boundary at the page level
- API errors return appropriate HTTP status codes (400, 401, 403, 404, 500)
- No `console.log` in committed code — use a logger utility
- Frontend displays a user-friendly error message for every error state

---

## 9. Security Rules

- Never log passwords, tokens, or PII
- All JWT secrets stored in `.env` — never hardcoded
- `.env` files are never committed (enforced via `.gitignore`)
- Input validation on both client and server using Zod schemas
- File uploads are validated for MIME type and size before processing
- Admin status is always verified on the server — never trust client-side role claims

---

## 10. Git & Version Control Rules

- Branch naming: `feature/feature-name`, `fix/bug-name`, `docs/doc-name`
- Commit messages follow Conventional Commits:
  - `feat: add video recording timer`
  - `fix: resolve SJT navigator state bug`
  - `docs: update API overview`
  - `chore: upgrade prisma to 5.x`
- Every commit must leave the application in a working state
- No direct commits to `main` — use feature branches and PRs

---

## 11. Testing Rules

- Unit tests for all utility functions and hooks
- Integration tests for all API endpoints
- Component tests for stateful UI components (timer, navigator, recorder)
- E2E tests for critical paths: login ? assessment ? submit
- Test files colocated with source: `Component.test.tsx`
- No feature is merged without passing tests for its critical path

---

## 12. Environment Configuration

- Three environments: `development`, `test`, `production`
- Config loaded via `dotenv` on the backend
- Frontend environment variables prefixed with `VITE_`
- `.env.example` maintained with all required keys (no values)
- Never use production credentials in development

---

## 13. Performance Rules

- No synchronous operations that block the event loop on the server
- Images and media served with appropriate cache headers
- Lazy-load module pages using React `lazy()` and `Suspense`
- Database queries must include appropriate indexes for all `WHERE` clauses
- Avoid N+1 queries — use Prisma's `include` to batch-load related data

---

## 14. Code Review Standards

All code submitted for review must:
- Pass TypeScript compilation with zero errors
- Pass ESLint with zero warnings
- Have no TODO comments (convert to tracked issues)
- Include unit tests for new utility functions
- Be self-consistent — no mixed naming conventions within a file
