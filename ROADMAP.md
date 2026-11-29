# Luna Roadmap

Planned improvements for upcoming open-source releases:

1. **Workspace JSON Export & Import**: One-click full portfolio backup (`projects`, `snapshots`, `updateRecords`) with schema validation for migrating between browsers or machines.
2. **SQLite Storage Adapter**: Optional `better-sqlite3` / Drizzle backend replacing `.data/milestone-comments.json` for single-file server persistence of both projects and client feedback.
3. **Share Link Expiry & Revocation**: Optional server-backed short share tokens with expiration dates and instant revocation controls.
4. **CSV & PDF Executive Reports**: Export filtered portfolio summaries and milestone timelines into client-ready PDFs or accounting CSVs.
5. **Multi-Currency Exchange Normalization**: Normalize mixed-currency portfolios (`$`, `€`, `£`, `₹`) into a chosen display currency using configurable conversion rates.
6. **Optional Workspace Authentication**: Lightweight passkey or single-owner session guard for teams deploying Luna on a public domain.
7. **Webhook Notifications**: Trigger Slack, Discord, or generic webhooks when a project crosses the 80% budget warning or 14-day stagnation threshold.
8. **End-to-End Playwright Suite**: Automated browser tests verifying onboarding, client share isolation, dark mode contrast, and Luna Dock updates.
