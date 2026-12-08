<div align="center">

# 🌙 Luna

**Local-first project tracker for freelancers and agencies, with a client portal that never exposes your financials.**

[![CI](https://github.com/<GITHUB_USER>/<REPO_NAME>/actions/workflows/ci.yml/badge.svg)](https://github.com/<GITHUB_USER>/<REPO_NAME>/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-blue.svg)](CONTRIBUTING.md)

[Live Demo](<DEMO_URL>) · [Report a Bug](https://github.com/<GITHUB_USER>/<REPO_NAME>/issues/new?template=bug_report.yml) · [Request a Feature](https://github.com/<GITHUB_USER>/<REPO_NAME>/issues/new?template=feature_request.yml)

<!-- Replace with a real screenshot or GIF (put files in docs/images/) -->
<img src="<img width="1356" height="796" alt="image" src="https://github.com/user-attachments/assets/4cbf779a-347d-4189-acff-2ba402661d79" />
" alt="Luna dashboard" width="850" />

</div>

---

## Why Luna?

Most project tools force you to pick: either clients see too much (budgets, internal risk, margins) or you spend hours hand-writing status updates in spreadsheets and docs.

Luna gives you one workspace with two sides:

- **For you:** a private portfolio view with budgets, ROI, health scores, and automatic warnings.
- **For your clients:** a clean, read-only progress page with milestones and feedback, and **zero financial data**.

No account. No database. No setup. Your data stays in your browser.

## Features

### Portfolio workspace
- **Empty-by-default onboarding** with quickstart templates or manual project creation
- **Four views:** Grid, Ledger/Table, Milestone Roadmap, and Audit Trail
- **Live search** (press `/`) with match highlighting across names, descriptions, tags, and milestones
- **Sorting** by health score, project value, or target date

### Full project lifecycle
- Detail modal with five tabs: **Overview, Progress & Velocity, Financials & ROI, Milestones, Audit Trail**
- Edit everything in place: status, stage, progress, dates, value, cost, tags, tech stack, architecture notes, outcomes
- Archive, restore, or delete (with two-step confirmation)
- Every manual edit is recorded in the audit trail

### Proactive monitoring
- **Budget alerts:** amber above 80% of project value spent, crimson above 100%
- **Stagnation alerts:** flags projects with no progress for more than 14 days

### Client portal
- **Share links** (`?share=<token>`) containing a sanitized snapshot: progress, timeline, milestones, optional tech stack, verified outcomes
- **Strict financial isolation:** cost, project value, realized value, potential value, ROI, budget warnings, and internal risk flags are never included in the token or rendered in the client view
- **Milestone feedback:** clients can leave *Feedback*, *Approve*, or *Question* notes
- **Feedback inbox** with unread counters and deep links to the right milestone
- **Preview and export:** preview the portal before sharing, or copy a Markdown progress report

### Luna Dock (AI optional)
Type updates in plain English, such as *"Website redesign is 70% done, spent another $400"*, and Luna updates the project.

- With a `GEMINI_API_KEY`, parsing, insights, and portfolio Q&A use Google Gemini
- **Without a key**, a deterministic local parser handles updates and insights, so the app works fully offline of any AI

## Quick start

### Option 1: Docker (recommended)

```bash
git clone https://github.com/<GITHUB_USER>/<REPO_NAME>.git
cd <REPO_NAME>
docker compose up --build
```

Open <http://localhost:3000>.

### Option 2: Node.js

**Requirements:** Node.js 18+ (or Bun)

```bash
git clone https://github.com/<GITHUB_USER>/<REPO_NAME>.git
cd <REPO_NAME>
npm install
cp .env.example .env     # optional
npm run dev
```

Open <http://localhost:3000>.

## Configuration

All variables are optional. Copy `.env.example` to `.env` to set them.

| Variable | Description | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | Enables Gemini-powered parsing, insights, and Q&A. Without it, local heuristics are used. | *(unset)* |
| `APP_URL` | Public base URL where the app is hosted. Used for share links and CORS. | `http://localhost:3000` |
| `DISABLE_HMR` | Set to `true` to disable Vite hot reload in managed preview environments. | `false` |

> ⚠️ Never commit your `.env` file. The Gemini key is used **server-side only** and is never sent to the browser.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Express server with Vite middleware on port 3000 |
| `npm run lint` | Run TypeScript type checks |
| `npm test` | Run the unit tests |
| `npm run build` | Build the client (`dist/`) and server bundle (`dist/server.cjs`) |
| `npm start` | Run the production server |
| `npm run clean` | Remove build artifacts |

## How it works

```
┌──────────────────────────────┐        ┌──────────────────────────┐
│  Browser (React 19 + Vite)   │        │  Express server          │
│                              │  /api  │                          │
│  localStorage:               │◄──────►│  Luna endpoints          │
│   projects, snapshots,       │        │   (Gemini + heuristics)  │
│   audit records, insights    │        │                          │
│                              │        │  .data/                  │
│  ?share=<token> client view  │        │   milestone-comments.json│
└──────────────────────────────┘        └──────────────────────────┘
```

- **Local-first:** your portfolio lives in browser `localStorage`, with no login or database.
- **Self-contained share links:** the `?share=` token carries a sanitized snapshot, so clients on any device can view progress without access to your browser.
- **Synced comments:** client milestone comments are saved by the server in `.data/milestone-comments.json` and cached locally, so they reach your workspace.

More detail: [`docs/architecture.md`](docs/architecture.md) and [`docs/api.md`](docs/api.md).

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4, Recharts, Motion, Lucide |
| Backend | Express 4, tsx, esbuild |
| AI (optional) | Google GenAI SDK (`@google/genai`) |
| Testing | Vitest |

## Limitations

Luna is early (v0.1). Please know what it is and isn't:

- **Single-user.** There is no authentication or multi-user workspace.
- **Data is per-browser.** Clearing browser storage deletes your portfolio. Back up important data.
- **Comments are stored in a JSON file** on the server, which is fine for personal or small-team self-hosting but not for multi-tenant hosting.
- **Share links contain a snapshot.** Updating a project does not update links you already sent; generate a new link.

## Roadmap

- [ ] Export and import workspace (JSON backup)
- [ ] Optional database backend (SQLite) for comments and projects
- [ ] Authentication for self-hosted team use
- [ ] Revocable and expiring share links
- [ ] Email notifications for new client feedback
- [ ] Custom branding for the client portal
- [ ] CSV export of the ledger view
- [ ] Localization (i18n)

See [`ROADMAP.md`](ROADMAP.md) and the [open issues](https://github.com/<GITHUB_USER>/<REPO_NAME>/issues).
Look for the `good first issue` label if you'd like to contribute.

## Contributing

Contributions are welcome! Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) first.

1. Fork the repo and create a branch: `git checkout -b feat/my-feature`
2. Make your changes and add tests where it makes sense
3. Run `npm run lint && npm test && npm run build`
4. Commit using [Conventional Commits](https://www.conventionalcommits.org/) and open a pull request

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

Found a vulnerability? Please **do not** open a public issue. Follow the steps in [`SECURITY.md`](SECURITY.md).

## License

Released under the [MIT License](LICENSE) © <YEAR> <YOUR_NAME_OR_ORG>.

---

<div align="center">

If Luna is useful to you, consider giving it a ⭐. It helps others find the project.

</div>
