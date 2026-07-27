# CI/CD PIPELINE SPECIFICATION — EXAMPREP PRO

## GitHub Actions Workflow (`.github/workflows/ci.yml`)

The CI/CD pipeline triggers automatically on every push or pull request to `main`, `master`, and `develop` branches.

### Pipeline Stages

1. **Backend Build & Jest Test Suite**:
   - Sets up Node.js 20.
   - Installs dependencies (`npm ci`).
   - Generates Prisma client (`npm run prisma:generate`).
   - Executes unit & integration test suite (`npm test`).
   - Verifies TypeScript build (`npm run build`).

2. **Candidate App Build**:
   - Installs candidate app dependencies.
   - Runs TypeScript typecheck & Vite production build (`tsc && vite build`).

3. **Admin App Build**:
   - Installs admin app dependencies.
   - Runs TypeScript typecheck & Vite production build (`tsc && vite build`).
