# N BOX — TMDB + React

N BOX is a React/Vite movie and TV discovery/review interface. The catalogue is API-driven through TMDB; personal ratings, reviews, watchlist, watched and favorites remain local until a backend is added.

## TMDB setup

1. Copy `.env.local.example` to `.env.local`.
2. Put your TMDB **API Read Access Token** in `VITE_TMDB_READ_TOKEN`.
3. Optionally put your TMDB v3 API key in `VITE_TMDB_API_KEY` as a local-development fallback.
4. Restart Vite after changing `.env.local`:

```bash
npm install
npm run dev
```

Vite loads `.env` files when the dev server starts, so changing them requires a restart.

## Authentication behavior

N BOX prefers the TMDB Read Access Token and sends it as:

```http
Authorization: Bearer YOUR_READ_ACCESS_TOKEN
```

If TMDB returns **401 Unauthorized**, N BOX does not repeatedly retry the same bad token. When a v3 API key is configured, it immediately tries that credential once as a fallback. This prevents an invalid/stale Bearer token from making the entire catalogue unusable.

The home page also runs a lightweight TMDB connection check and shows whether the app is using the Read Access Token or the API-key fallback.

## API reliability

The TMDB service includes:

- request deduplication
- in-memory + session cache
- cache TTLs by request type
- stale-cache fallback
- request spacing
- timeout handling
- retry with exponential backoff for network/429/5xx failures
- `Retry-After` support
- search debouncing at the page level
- `append_to_response` for title details
- partial-section loading on the home page
- authentication diagnostics without exposing credentials in the UI

## Important security note

`.env.local` is ignored by Git. Vite exposes `VITE_*` variables to browser code, so these credentials are **not server-side secrets**. For a public production deployment, move TMDB calls to a backend/serverless proxy and keep the credentials there.

If credentials are ever committed or shared publicly, regenerate them in TMDB.
