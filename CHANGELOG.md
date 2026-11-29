# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-11-28

### Added
- **Local-First Portfolio Workspace**: Clean-slate `localStorage` persistence with Grid, Ledger/Table, Milestone Roadmap, and Audit Trail views.
- **Privacy-Safe Client Portal (`?share=<token>`)**: Shareable read-only progress links with strict isolation of internal financials and risk flags, live embedded/full preview, and Markdown report export.
- **Milestone Feedback & Inbox Alerts**: Client milestone comments (`Feedback`, `Approve`, `Question`) persisted to `.data/milestone-comments.json` with offline `localStorage` caching and a header unread Feedback Inbox.
- **Proactive Monitors & Velocity**: Automated `>80%` / `>100%` budget utilization alerts, `>14`-day snapshot stagnation detection, and a 4-week team milestone velocity sparkline.
- **Conversational Luna Dock**: Natural-language project creation, status updates, and portfolio Q&A powered by server-side `@google/genai` with deterministic heuristic fallbacks.
- **Global Theme Toggle**: High-contrast dark and light themes synced across the owner workspace, modals, charts, and shared client portal.
- **Security Hardening & Self-Hosting**: Express API hardening (`helmet`, `express-rate-limit`, `APP_URL`-scoped CORS, `100kb` JSON limit, input validation), multi-stage `Dockerfile`, `docker-compose.yml`, CI workflow, and Vitest test suite.
