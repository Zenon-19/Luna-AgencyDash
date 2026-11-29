# API Reference

All backend routes are served under `/api/*` by `server.ts`.

## Security & Limits

- **Payload size limit**: JSON request bodies are capped at `100kb`.
- **Rate limiting**: `/api/*` enforces a limit of `120` requests per `15` minutes per IP (`draft-7` rate-limit headers).
- **CORS**: Restricted to the origin configured in `APP_URL` when set (or `localhost` / `127.0.0.1` in development when `APP_URL` is unset).
- **Identifier validation**: Path and ID parameters (`projectId`, `commentId`, `milestone_id`) must match `^[a-zA-Z0-9_-]{1,120}$` and reject prototype-polluting keys (`__proto__`, `constructor`, `prototype`).
- **Headers**: Security headers are applied via `helmet` (with `frameguard` disabled to support embedded previews).

---

## Endpoints

### `GET /api/health`

Returns server readiness and whether a server-side Gemini API key is configured (without exposing the key itself).

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "hasGeminiKey": false,
  "timestamp": "2026-11-28T00:00:00.000Z"
}
```

---

### `POST /api/luna/parse-update`

Interprets a natural-language status update against sanitized project summaries. Uses Gemini when `GEMINI_API_KEY` is configured; automatically falls back to `parseUpdateHeuristic` otherwise.

**Request Body**
- `message` (`string`, required, max `4000` chars)
- `projects` (`array`, optional, max `200` project summaries)

---

### `POST /api/luna/generate-insights`

Generates 3–5 proactive portfolio insights (velocity leaders, stagnation risks, high-value milestones). Falls back to `generateHeuristicInsights` when no API key is present.

**Request Body**
- `projects` (`array`, optional, max `200` project summaries)

---

### `POST /api/luna/ask-query`

Answers conversational questions about portfolio metrics using Gemini or returns a concise local portfolio summary when running offline.

**Request Body**
- `query` (`string`, required, max `2000` chars)
- `projects` (`array`, optional, max `200` project summaries)
- `updates` (`array`, optional, capped at latest `10` entries)

---

### `POST /api/luna/create-project`

Extracts structured initial project metadata (`name`, `category`, `stage`, `progress_percentage`, `project_value`, etc.) from a short text prompt.

**Request Body**
- `prompt` (`string`, required, max `2000` chars)

---

### `GET /api/projects/:projectId/milestone-comments`

Loads persisted client and owner feedback comments for a given project from `.data/milestone-comments.json`.

**Response (`200 OK`)**
```json
{
  "comments": []
}
```

---

### `POST /api/projects/:projectId/milestone-comments`

Appends a new milestone comment (`feedback`, `approved`, or `question`) for a project (retaining up to the latest `500` comments per project).

**Request Body**
- `milestone_id` (`string`, required, safe ID)
- `author_name` (`string`, required, max `80` chars)
- `message` (`string`, required, max `1500` chars)
- `feedback_type` (`"feedback" | "approved" | "question"`, optional, defaults to `"feedback"`)
- `author_role` (`"client" | "owner"`, optional, defaults to `"client"`)

**Response (`201 Created`)**: `{ "comment": { ... } }`

---

### `DELETE /api/projects/:projectId/milestone-comments/:commentId`

Deletes a specific milestone comment by `commentId`.

**Response (`200 OK`)**: `{ "deleted": true }`
