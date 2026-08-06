# Assignment requirements checklist

## Minimum features

| # | Requirement | Implemented in |
|---|---|---|
| 1 | Chrome Extension (Manifest V3) | `extension/manifest.config.ts` |
| 2 | Background Service Worker | `extension/src/background/index.ts` |
| 3 | Content Script | `extension/src/content/index.ts` |
| 4 | Browser activity tracking (tab, URL, title, tab switches, navigation, focus) | `extension/src/background/activityTracker.ts` |
| 5 | User activity tracking (clicks, scroll, keyboard, copy, paste, timestamps) | `extension/src/content/interactionTracker.ts` |
| 6 | Periodic screen capture | `extension/src/background/screenshotCapture.ts` (chrome.alarms, default 8s) |
| 7 | Visual AI understanding (OCR / DOM parsing / vision model) | `backend/app/services/ocr.py` + `backend/app/services/ai/` (OCR + DOM context, pluggable local/OpenAI) |
| 8 | Backend REST API (`/events`, `/screenshots`, `/activity`, `/timeline`, `/sessions`) | `backend/app/api/*` |
| 9 | Database (users, sessions, browser_events, screenshots, activity_summary) | `backend/app/models/*`, [database-schema.md](database-schema.md) |
| 10 | Dashboard (timeline, screenshots, summaries, sessions, search/filter) | `dashboard/src/pages/TimelinePage.tsx` |

## Engineering expectations

| Expectation | Where |
|---|---|
| TypeScript throughout the extension and dashboard | `extension/tsconfig.json`, `dashboard/tsconfig.json` |
| Interfaces / typed contracts | `extension/src/shared/types.ts`, `backend/app/schemas/*` |
| Reusable services, dependency-injectable design | `backend/app/services/*`, `AiProvider` interface with swappable implementations |
| Error handling | `apiClient.ts` (best-effort POST), `ocr.py`/`openai_provider.py` (graceful fallback) |
| Logging | `console.info/warn` in extension, Python `logging` in backend |
| Environment variables / config files | `backend/.env.example`, `dashboard/.env.example`, `app/config/settings.py` |
| Linting / formatting | `.eslintrc.json` in both extension and dashboard |
| Modular architecture, no monolithic files | One responsibility per file across `background/`, `api/`, `services/` |

## Git workflow

| Requirement | Status |
|---|---|
| Feature branches per feature | `feature/project-setup` through `feature/documentation` (12 branches) |
| Small, logical commits | 2–3 commits per feature, each scoped to one concern |
| Merge commits (`--no-ff`), never squashed | Every feature merged into `main` with `git merge --no-ff` |
| Branches preserved | All feature branches left in place after merge |
| History shows incremental development | `git log --oneline --graph --all` shows the full sequence |

## Documentation

| Requirement | Where |
|---|---|
| Architecture / system design / flow diagram | [architecture.md](architecture.md) |
| API documentation | [api.md](api.md) |
| Database schema | [database-schema.md](database-schema.md) |
| Privacy considerations | [privacy.md](privacy.md) |
| Design decisions | README.md "Design decisions" |
| Future improvements | README.md "Future improvements" |
