# API reference

Base URL defaults to `http://localhost:8000`. All request/response bodies are JSON.

## `POST /events`

Ingests a batch of browser and/or user interaction events.

```json
{
  "sessionId": "uuid",
  "events": [
    { "type": "tab_activated", "tabId": 12, "windowId": 1, "url": "https://github.com", "title": "GitHub", "timestamp": "2026-08-06T10:00:00Z" },
    { "type": "click", "url": "https://github.com", "title": "GitHub", "timestamp": "2026-08-06T10:00:01Z", "meta": { "tag": "a" } }
  ]
}
```

`201` → `{ "stored": 2 }`

## `POST /screenshots`

Ingests one periodically captured screenshot. Triggers OCR + AI summarization
server-side and returns the generated description.

```json
{
  "sessionId": "uuid",
  "tabId": 12,
  "url": "https://github.com/org/repo",
  "title": "org/repo: README",
  "capturedAt": "2026-08-06T10:00:02Z",
  "imageDataUrl": "data:image/jpeg;base64,..."
}
```

`201` → `{ "id": 1, "session_id": "uuid", "url": "...", "title": "...", "storage_path": "...", "captured_at": "...", "description": "Reading repository documentation" }`

## `POST /activity`

Accepts an externally supplied activity summary (for manual/curated entries;
screenshots already auto-generate one).

```json
{ "sessionId": "uuid", "url": "https://github.com", "title": "GitHub", "description": "Reading repository documentation", "provider": "local" }
```

## `GET /timeline`

Merged, time-descending feed across events, screenshots, and summaries.

Query params: `session_id` (optional), `search` (optional substring match on
url/title/description), `limit` (default 200, max 1000).

## `GET /sessions`

Lists all sessions with event/screenshot counts, most recent first.

## `GET /screenshots/{id}/image`

Serves the raw screenshot image (used by the dashboard for thumbnails).

## `GET /health`

Liveness check used by the extension popup.
