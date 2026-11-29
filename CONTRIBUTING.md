# Contributing to Luna

Thank you for your interest in contributing to Luna! We welcome bug reports, documentation improvements, unit tests, and feature pull requests.

Please note that this project follows a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

---

## Local Development Setup

### Prerequisites
- **Node.js** `>= 18` (Node 20 LTS recommended)
- **npm** `>= 9`

### Steps

```bash
git clone https://github.com/<GITHUB_USER>/<REPO_NAME>.git
cd <REPO_NAME>
npm install
cp .env.example .env
npm run dev
```

The development server runs at `http://localhost:3000`. All AI features have deterministic heuristic fallbacks, so no `GEMINI_API_KEY` is required for local development or testing.

---

## Branch Naming & Commit Style

### Branches
Create a descriptive branch from `main`:
- `feat/<short-description>` — new features or UI enhancements
- `fix/<short-description>` — bug fixes
- `docs/<short-description>` — documentation updates
- `test/<short-description>` — unit or integration tests
- `chore/<short-description>` — tooling, dependencies, or CI maintenance

### Commit Messages
We follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat: add CSV export to portfolio reports`
- `fix: clamp budget utilization display above 100%`
- `docs: update docker compose deployment notes`
- `test: add edge cases for stagnation detection`
- `chore: bump express-rate-limit dependency`

---

## Running Checks Locally

Before opening a pull request, verify all checks pass:

```bash
# Type-check TypeScript
npm run lint

# Build client and server bundles
npm run build

# Run Vitest unit tests
npm test
```

---

## Pull Request Checklist

- [ ] Code adheres to TypeScript strict types (`npm run lint` passes with zero errors).
- [ ] Production build succeeds (`npm run build`).
- [ ] New logic or bug fixes include unit tests and `npm test` passes.
- [ ] Client share views (`ClientProgressView`, `buildClientSharePayload`) never expose internal financials (`cost_to_date`, `project_value`, `realized_value`, `potential_value`, ROI, or risk flags).
- [ ] No secrets, `.env` files, `.data/` files, or personal data are committed.
- [ ] Documentation (`README.md` or `docs/`) is updated if behavior or configuration changes.
