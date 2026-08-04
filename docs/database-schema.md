# Database schema

SQLAlchemy models live in `backend/app/models/`. Default engine is SQLite
(`backend/data/visual_ai_agent.db`), swappable to Postgres/Supabase via the
`DATABASE_URL` env var — the models are dialect-agnostic.

## Tables

### `users`
One row per extension install (no auth in this project — see README's
design decisions).
| column | type | notes |
|---|---|---|
| id | string (uuid) | PK |
| label | string | human-friendly name, defaults to "default-user" |
| created_at | datetime | |

### `sessions`
A contiguous window of browsing activity (see extension `sessionManager`,
resets after 30 min idle).
| column | type | notes |
|---|---|---|
| id | string (uuid) | PK |
| user_id | string | FK -> users.id |
| started_at | datetime | |
| last_seen_at | datetime | |

### `browser_events`
Every raw signal: tab/navigation/focus changes ("browser" source) and DOM
interactions ("user" source: click/scroll/keydown/copy/paste).
| column | type | notes |
|---|---|---|
| id | int | PK |
| session_id | string | FK -> sessions.id |
| source | string | "browser" \| "user" |
| type | string | e.g. tab_activated, click, scroll |
| tab_id / window_id | int, nullable | |
| url / title | string, nullable | |
| meta_json | string, nullable | coarse metadata only, see docs/privacy.md |
| occurred_at | datetime | client-reported timestamp |
| received_at | datetime | server receipt timestamp |

### `screenshots`
Metadata for a periodically captured visible-tab image. The image bytes are
written to disk (`storage/screenshots/`) or Supabase Storage; this row holds
the reference.
| column | type | notes |
|---|---|---|
| id | int | PK |
| session_id | string | FK -> sessions.id |
| tab_id | int | |
| url / title | string | |
| storage_path | string | relative path or storage URL |
| captured_at | datetime | |
| received_at | datetime | |

### `activity_summary`
The semantic description generated from a screenshot (OCR + local
summarizer, or OpenAI — see `app/services/ai/`).
| column | type | notes |
|---|---|---|
| id | int | PK |
| session_id | string | FK -> sessions.id |
| screenshot_id | int, nullable | FK -> screenshots.id |
| url / title | string | |
| description | text | e.g. "Reading a GitHub repository README" |
| ocr_text | text, nullable | raw OCR output |
| provider | string | "local" \| "openai" |
| generated_at | datetime | |

## Relationships

```
users 1---N sessions 1---N browser_events
                     1---N screenshots 1---1 activity_summary
                     1---N activity_summaries
```
