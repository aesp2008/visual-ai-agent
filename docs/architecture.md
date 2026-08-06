# Architecture

## System overview

```mermaid
flowchart LR
    subgraph Extension [Chrome Extension — Manifest V3]
        CS[Content Script] -- USER_EVENT / PAGE_CONTEXT --> BG[Background Service Worker]
        BG -- chrome.tabs / webNavigation / windows --> BG
        BG -- chrome.alarms: capture every 8s --> BG
    end

    BG -- POST /events --> API
    BG -- POST /screenshots --> API

    subgraph Backend [FastAPI Backend]
        API[REST API] --> DB[(SQLite / Postgres)]
        API --> Storage[(Screenshot storage)]
        API --> OCR[Tesseract OCR]
        API --> AI[AI Provider\nlocal or OpenAI]
        OCR --> AI
        AI --> DB
    end

    Dashboard[React Dashboard] -- GET /timeline, /sessions --> API
```

## Chrome extension design

- **Background service worker** (`extension/src/background/`) is the only
  context that talks to `chrome.storage`, schedules alarms, and calls the
  backend. It is non-persistent (MV3), so all state (session id, event
  buffer) lives in `chrome.storage.local`, and periodic work uses
  `chrome.alarms` instead of `setInterval`.
- **Content script** (`extension/src/content/`) runs on every page and only
  relays coarse interaction signals and DOM-derived page context via
  `chrome.runtime.sendMessage` — it never touches storage or the network
  directly, since a page's CSP could block that.
- **Popup** (`extension/src/popup/`) is a thin status/settings view: enable
  toggle, buffered event count, backend health, backend URL override.

## Backend design

- `app/api/*` — thin FastAPI routers, one per resource (events, screenshots,
  activity, timeline, sessions), each delegating to `app/services/*`.
- `app/services/session_service.py` — resolves-or-creates the `Session` row
  for a client-generated session id.
- `app/services/storage.py` — `LocalStorageBackend` writes screenshots to
  disk behind a `save()/read_bytes()` interface; swapping to Supabase
  Storage means implementing that interface, not touching the API layer.
- `app/services/ocr.py` — wraps Tesseract via `pytesseract`, degrading to
  `None` when the binary isn't installed rather than failing ingestion.
- `app/services/ai/` — the pluggable provider architecture: `AiProvider` is
  an interface with a `describe(ScreenContext) -> str` method;
  `LocalAiProvider` (default) is a fully offline rule set over URL/OCR/DOM
  headings, `OpenAiProvider` is opt-in via config and falls back to the
  local provider on any failure.
- `app/models/*` — SQLAlchemy models for `users`, `sessions`,
  `browser_events`, `screenshots`, `activity_summary` (see
  [database-schema.md](database-schema.md)).

## Data flow: from click to timeline

1. User clicks/scrolls/types/copies on a page → content script relays a
   `UserEvent` to the background worker → buffered in `chrome.storage.local`.
2. Every 10s (or when the buffer fills), the background worker flushes the
   buffer via `POST /events`, which the backend classifies (browser vs. user
   source) and stores as `browser_events` rows.
3. Every 8s, the background worker captures the active tab via
   `chrome.tabs.captureVisibleTab` and `POST`s it to `/screenshots`.
4. The backend writes the image to disk, runs OCR, passes
   `{url, title, ocr_text}` to the active AI provider, and stores the
   resulting description as an `activity_summary` row linked to the
   screenshot.
5. The dashboard polls `GET /timeline`, which merges events, screenshots,
   and summaries into one time-ordered feed, and `GET /sessions` for the
   session list sidebar.

## Chrome API limitations (and how they're handled)

| Limitation | Handling |
|---|---|
| `chrome.tabs.captureVisibleTab` only captures the active+focused tab in a visible window | Capture runs on an interval against whatever tab is currently active, rather than trying (impossibly) to capture background tabs |
| Capture is rate-limited (`MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND`) | Default interval is 8s, well under the limit; failures are caught and logged, not retried in a tight loop |
| MV3 service workers are non-persistent | All state lives in `chrome.storage.local`; periodic work uses `chrome.alarms`, not `setInterval` |
| Content scripts can't call most `chrome.*` APIs or reliably reach arbitrary hosts | All storage/network operations are proxied through the background worker via `chrome.runtime.sendMessage` |
