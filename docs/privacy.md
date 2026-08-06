# Privacy considerations

This project is a monitoring tool by design, so data minimization decisions
are made deliberately and documented here rather than left implicit.

## What is collected

- **Browser-level activity**: active tab, URL, page title, tab switches, navigation, window focus changes.
- **Coarse interaction signals**: that a click/scroll/keypress/copy/paste occurred, throttled, with only structural metadata (element tag name, role) — never the clicked text, scrolled content, or the actual key/characters typed.
- **Periodic screenshots** of the visible tab (default every 8s) while a tab is active and focused.
- **OCR text and AI-generated descriptions** derived from those screenshots.

## What is deliberately NOT collected

- Raw keystrokes or typed field values (`interactionTracker.ts` records only that a keydown happened, throttled to at most once per 2s — never `event.key` or input contents).
- Form field values, passwords, or copy/paste *contents* (only the fact that copy/paste occurred).
- Screenshots of tabs that are not the active, focused tab (a Chrome API limitation — see README's "Chrome API limitations" — which happens to also be the privacy-preferable behavior).
- Any data from `chrome://` or other non-http(s) pages (explicitly filtered in `screenshotCapture.ts`).

## User control

- The popup's "Tracking enabled" toggle disables all event recording and screenshot capture immediately (checked at the top of every listener).
- The backend URL is user-configurable, so data can be pointed at a self-hosted instance rather than a third party.
- All stored data lives in a database and screenshot directory the user controls; there is no telemetry to any Anthropic/Google/OpenAI service unless the user explicitly opts into `AI_PROVIDER=openai` with their own API key.

## Production hardening (not implemented in this demo)

- Per-user authentication and per-user data isolation (currently single-tenant, no login).
- Encryption at rest for the screenshot store and database.
- A configurable retention policy / automatic deletion of old screenshots.
- An explicit consent/onboarding flow before first capture.
