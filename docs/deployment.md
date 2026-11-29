# Deployment Guide

Luna compiles into a single static frontend (`dist/`) and an Express server bundle (`dist/server.cjs`) served on port `3000`.

## Environment Variables

Copy `.env.example` to `.env` before deploying:

```env
GEMINI_API_KEY=
APP_URL=
DISABLE_HMR=
```

- **`GEMINI_API_KEY`**: Optional. Keep strictly server-side; never expose via `VITE_*` variables.
- **`APP_URL`**: Set to your public HTTPS URL (e.g. `https://luna.example.com`) so CORS rules on `/api/*` restrict cross-origin requests to your deployment domain.
- **`PORT`**: Optional HTTP port override (defaults to `3000`).
- **`DISABLE_HMR`**: Set to `true` in production or proxied environments if needed.

---

## Docker & Docker Compose (Recommended)

The included `Dockerfile` uses a multi-stage Node 20 Alpine build and runs `dist/server.cjs` as the non-root `node` user. `docker-compose.yml` mounts a named volume (`luna_data`) to `/app/.data` so milestone comments survive container restarts.

```bash
cp .env.example .env
# Edit .env to set APP_URL (and optionally GEMINI_API_KEY)
docker compose up -d --build
```

Verify the server is healthy:

```bash
curl http://localhost:3000/api/health
```

---

## Render / Railway / Fly.io (Node Service)

1. Connect the repository and select Node `>= 18`.
2. **Build command**: `npm ci && npm run build`
3. **Start command**: `npm start` (runs `node dist/server.cjs` with `NODE_ENV=production`)
4. Attach a persistent disk mounted at `/app/.data` (or `<workdir>/.data`) if you rely on server-persisted milestone comments across redeploys.
5. Set `APP_URL` (and optionally `GEMINI_API_KEY`) in the platform's secret manager.

---

## Static / Vercel Notes

Because Luna stores portfolio projects in browser `localStorage`, the frontend builds cleanly as static assets (`vite build`). However, server-side Gemini routing and persistent `.data/milestone-comments.json` storage require running `server.ts` / `dist/server.cjs` on a persistent Node container. On ephemeral serverless platforms without a persistent filesystem, milestone comments will fall back to browser `localStorage`.
