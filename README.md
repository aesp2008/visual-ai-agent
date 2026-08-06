# Visual AI Agent

A Chrome extension (Manifest V3) that observes browser activity, periodically
captures the visible tab, extracts a semantic understanding of what's on
screen (OCR + rule-based summarization, with an optional OpenAI provider),
and stores everything in a queryable backend so it can be reviewed on a
searchable timeline dashboard.

```
User opens GitHub          → Agent records: "Viewing a GitHub repository"
User opens a README        → Agent records: "Reading repository documentation"
User switches to ChatGPT   → Agent records: "Using ChatGPT"
User searches StackOverflow → Agent records: "Searching or reading Stack Overflow"
```

## Architecture

See [docs/architecture.md](docs/architecture.md) for the full system design
and data-flow diagram. In short:

- **`extension/`** — Manifest V3 extension: background service worker
  (activity tracking, screenshot capture, event buffering/flushing),
  content script (DOM interaction tracking), popup (status/settings).
- **`backend/`** — FastAPI REST API, SQLAlchemy models, OCR (Tesseract), and
  a pluggable AI provider (local rule-based by default, OpenAI optional).
- **`dashboard/`** — React + TypeScript + Vite app rendering a searchable,
  session-filterable timeline of events, screenshots, and AI summaries.

## Folder structure

```
visual-ai-agent/
  extension/            Chrome Manifest V3 extension
    src/background/     Service worker: tracking, sessions, buffering, capture
    src/content/        Content script: DOM interaction + page context
    src/popup/          Toolbar popup UI
    src/shared/         Types/config shared across all three contexts
  backend/               FastAPI backend
    app/api/             REST routers (events, screenshots, activity, timeline, sessions)
    app/models/          SQLAlchemy models
    app/services/        Session/storage/OCR/AI services
    app/services/ai/     Pluggable AI provider architecture
  dashboard/             React + TypeScript + Vite dashboard
  docs/                  Architecture, API, schema, privacy, checklist
  docker/                Dockerfiles + docker-compose for backend/dashboard
```

## Installation & running locally

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows; use `source .venv/bin/activate` on macOS/Linux
pip install -r requirements.txt
copy .env.example .env        # `cp` on macOS/Linux
uvicorn app.main:app --reload --port 8000
```

Runs with zero external setup: SQLite database and local-disk screenshot
storage are created automatically. See [backend/README.md](backend/README.md).

### 2. Dashboard

```bash
cd dashboard
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`. See [dashboard/README.md](dashboard/README.md).

### 3. Extension

```bash
cd extension
npm install
npm run dev
```

Load the generated `extension/dist/` folder as an unpacked extension via
`chrome://extensions` → Developer mode → Load unpacked. See
[extension/README.md](extension/README.md).

### Docker (optional)

```bash
docker compose -f docker/docker-compose.yml up --build
```

## Configuration

| File | Purpose |
|---|---|
| `backend/.env` | `DATABASE_URL`, `SCREENSHOT_STORAGE_DIR`, `AI_PROVIDER` (`local`/`openai`), `OPENAI_API_KEY`, `CORS_ORIGINS` |
| `dashboard/.env` | `VITE_API_BASE_URL` |
| Extension popup | Backend URL override, tracking enable/disable toggle |

## API documentation

See [docs/api.md](docs/api.md).

## Database schema

See [docs/database-schema.md](docs/database-schema.md).

## Design decisions

- **AI provider is pluggable, not hardcoded.** `AiProvider` is a small
  interface (`describe(ScreenContext) -> str`); the default
  `LocalAiProvider` runs fully offline (URL/domain rules + OCR text + DOM
  headings) so the assignment's "Visual AI Understanding" requirement is
  met with zero API keys and zero external calls. An `OpenAiProvider`
  implementation is a drop-in swap via `AI_PROVIDER=openai` +
  `OPENAI_API_KEY`, and it falls back to the local provider on any error.
- **Screenshot capture is interval-based, not per-event.** Chrome only
  allows capturing the active, focused tab, and rate-limits calls — see
  [docs/architecture.md](docs/architecture.md#chrome-api-limitations-and-how-theyre-handled).
- **SQLite by default, Postgres-ready.** `DATABASE_URL` is the only thing
  that changes to point at Supabase/Postgres in production; the
  SQLAlchemy models are dialect-agnostic.
- **No login/auth.** Out of scope for this assignment; one `User` row per
  install is enough to demonstrate multi-installation data separation
  without building real authentication.

## Privacy considerations

See [docs/privacy.md](docs/privacy.md) — summary: no raw keystrokes, no
form/copy-paste contents, no capture of unfocused tabs or non-http(s)
pages, and a one-click disable toggle in the popup.

## Future improvements

- Real-time dashboard updates (WebSocket/SSE instead of polling).
- Per-user auth and multi-tenant data isolation.
- Configurable data retention / automatic screenshot expiry.
- Alembic-managed migrations instead of `create_all` on startup.
- A vision-model provider (e.g. multimodal GPT) that reasons over the raw
  image directly, as an alternative to the OCR + text-only approach.

## Requirements checklist

See [docs/requirements-checklist.md](docs/requirements-checklist.md) for a
full mapping of every assignment requirement to its implementation.

## Approach summary

See [docs/approach.md](docs/approach.md) for a concise (~230 word)
explanation of the overall approach and steps taken.
