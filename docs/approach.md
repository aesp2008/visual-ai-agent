# Approach

My approach started with the data flow, since everything else follows from
it: a Manifest V3 extension observes the browser, a FastAPI backend stores
and interprets what it sees, and a React dashboard renders it back.

For the **extension**, I split responsibilities across the three contexts
Chrome enforces: the background service worker owns state and networking
(since it's the only context with reliable `chrome.*` and `fetch` access),
the content script only relays coarse DOM signals — clicks, throttled
scroll/keydown, copy/paste — never raw text or keystrokes, and the popup is
a thin status view. Because MV3 workers are non-persistent, I used
`chrome.storage.local` for state and `chrome.alarms` instead of
`setInterval` for periodic screenshot capture and event flushing, so
tracking survives worker restarts.

For **screen monitoring**, `chrome.tabs.captureVisibleTab` grabs the active
tab every 8 seconds (its own rate limits rule out per-event capture). Each
screenshot flows through Tesseract OCR, then a pluggable `AiProvider`
interface — a local, offline rule-based summarizer by default, with an
optional OpenAI provider — turns URL/OCR text into a short description like
"Reading repository documentation."

The **backend** uses FastAPI with SQLAlchemy models for
users/sessions/browser_events/screenshots/activity_summary, defaulting to
SQLite so it runs with zero setup. The **dashboard** merges events,
screenshots, and summaries into one searchable, session-filterable
timeline.

Throughout, I built one feature per Git branch, merged with `--no-ff` to
preserve full history, verifying each layer (backend smoke tests, dashboard
build) before moving on.
