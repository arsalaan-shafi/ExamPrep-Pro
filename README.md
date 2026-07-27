# ExamPrep Pro — Private Assessment Platform

ExamPrep Pro is a private, full-stack, multi-module assessment platform inspired by modern enterprise pre-employment assessments.

## Monorepo Architecture

- **`client/`**: Frontend workspace
  - **`apps/candidate/`**: Candidate Assessment SPA (React + TypeScript + Vite + TailwindCSS)
  - **`apps/admin/`**: Admin Management SPA (React + TypeScript + Vite + TailwindCSS)
  - **`shared/`**: Shared Design System primitives, custom hooks, services, types, and utilities
- **`server/`**: Backend REST API (Node.js + Express + Prisma ORM + PostgreSQL)

## Documentation

All architecture and design specifications are located in the root markdown files:
- `PRODUCT_REQUIREMENTS.md`
- `MASTER_PLAN.md`
- `SYSTEM_ARCHITECTURE.md`
- `DESIGN_SYSTEM.md`
- `EXAM_ENGINE.md`
- `PROJECT_STRUCTURE.md`
- `DATABASE_OVERVIEW.md`
- `API_OVERVIEW.md`
