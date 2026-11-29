# Luna

> Local-first project tracker for freelancers and agencies, with a client portal that never exposes your financials.

[![CI](https://github.com/<GITHUB_USER>/<REPO_NAME>/actions/workflows/ci.yml/badge.svg)](https://github.com/<GITHUB_USER>/<REPO_NAME>/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg)](LICENSE)

**Live Demo:** [<LIVE_DEMO_URL>](<LIVE_DEMO_URL>)

---

## Screenshots

| Portfolio Command Center | Client-Safe Share Portal |
| --- | --- |
| ![Luna Portfolio Dashboard](docs/images/dashboard-overview.png) | ![Luna Client Share Portal](docs/images/client-portal.png) |

> Demo walkthrough GIF placeholder: `docs/images/luna-dock-demo.gif`

---

## Quick Start

### Option 1: Docker Compose (Recommended for Self-Hosting)

```bash
cp .env.example .env
docker compose up -d --build
# Open http://localhost:3000
```

### Option 2: Local Node.js (`>= 18`)

```bash
cp .env.example .env
npm ci && npm run build
npm start
# Open http://localhost:3000 (use `npm run dev` for development)
```

---

## Features

- **Local-First Portfolio Store**: Projects, progress snapshots, update history, theme preference, and client feedback inbox states persist in browser `localStorage` with zero external database dependency.
- **Sanitized Client Progress Portal**: Share a project via a Base64URL `?share=...` token or exported Markdown report—budget, `cost_to_date`, `project_value`, ROI, health scores, and internal risk/stagnation flags are strictly stripped before encoding.
- **Milestone Feedback Persistence**: Clients can approve milestones, ask questions, or leave feedback directly on shared links; comments persist on the server in `.data/milestone-comments.json` (with client cache fallback).
- **Luna Dock Natural-Language Assistant**: Parse status updates, create projects from plain text, generate proactive portfolio insights, and query KPIs—powered optionally by Gemini (`GEMINI_API_KEY`) or 100% offline via the built-in heuristic fallback parser.
- **Budget & Stagnation Monitors**: Automatic 80% / >100% budget utilization warnings and 14-day progress stagnation alerts.
- **Team Velocity & Light/Dark Themes**: Weekly milestone completion trend indicator and instant high-contrast light/dark theme toggle.

---

## How It Works

1. **Local-First Storage**: Your full portfolio state stays in the browser under `luna_*` keys (`localStorage`). New installations start clean and optionally let you load a generic sample portfolio from the onboarding empty state. See [Architecture & Storage Reference](docs/architecture.md) for the full key table.
2. **Share Links Without Financial Leaks**: When generating a client portal link, `buildClientSharePayload` extracts only schedule, stage, progress history, public updates, architecture/tech stack (optional), and milestones into an encoded `?share=` URL. All financial and risk fields are excluded by construction.
3. **Luna Dock + Heuristic Fallback**: Prompts sent from the command dock go to `/api/luna/*` on the Express server. When `GEMINI_API_KEY` is configured on the server, Gemini handles structured extraction; when unset or unreachable, the shared deterministic heuristic parser in `src/utils/heuristics.ts` parses percentages, currencies, and project updates seamlessly.

---

## Configuration

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | *(empty)* | Server-side Google Gemini API key. Leave blank to run purely on the heuristic engine. Never exposed to client bundles. |
| `APP_URL` | No | *(empty)* | Canonical public origin (e.g. `https://luna.example.com`). Restricts `/api/*` CORS origins when set. |
| `PORT` | No | `3000` | HTTP port bound by the Express server. |
| `DISABLE_HMR` | No | `false` | Set to `true` to disable Vite HMR websocket usage behind strict proxies. |

For endpoints, payload limits, and hosting instructions, see [API Reference](docs/api.md) and [Deployment Guide](docs/deployment.md).

---

## Limitations

- **Single-User Workspace**: Portfolio data lives in the browser (`localStorage`), so projects do not automatically sync across different browsers or team devices unless exported/shared.
- **JSON-File Comment Storage**: Client milestone comments are written to `.data/milestone-comments.json` on disk. This is suitable for single-instance self-hosting, not high-concurrency multi-node clusters.
- **No Multi-Tenant Authentication**: Designed for a single freelancer or agency operator. Anyone with access to the hosted URL or a project share link can view or post comments scoped to that project ID.

---

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned features including JSON/CSV import-export, SQLite/PostgreSQL storage adapters, and optional workspace authentication. Looking to contribute? Check [Good First Issues](docs/good-first-issues.md).

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.

## License

MIT — see [LICENSE](LICENSE).
