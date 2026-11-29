# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `0.1.x` | Yes |
| `< 0.1.0` | No |

---

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting**:

1. Go to the repository's **Security** tab on GitHub:
   `https://github.com/<GITHUB_USER>/<REPO_NAME>/security/advisories/new`
2. Click **Report a vulnerability** and provide:
   - A clear description of the issue and affected component(s)
   - Steps to reproduce or a minimal proof of concept
   - Potential impact (e.g., data exposure, XSS, server DoS, financial leakage in client share tokens)
   - Any suggested remediation if known

If GitHub private reporting is unavailable, you may contact `<CONTACT_EMAIL>`.

---

## Response Expectations

- **Initial acknowledgment**: Within **72 hours** of receiving your report.
- **Triage & severity assessment**: Within **7 days**, including confirmation of whether the issue is reproducible.
- **Fix & coordinated disclosure**: Target **14–30 days** for a patch release depending on severity, coordinated with the reporter before public disclosure.

---

## Security Design Scope

Key security invariants in Luna include:
- `GEMINI_API_KEY` is strictly server-side (`server.ts`) and never exposed to client bundles.
- Shared client progress tokens (`ClientSharePayload`) explicitly strip internal financials (`cost_to_date`, `project_value`, `realized_value`, `potential_value`, ROI) and internal risk/stagnation flags.
- Express API endpoints enforce `helmet` headers, `APP_URL`-scoped CORS, `100kb` JSON body limits, ID sanitization, and rate limiting.
