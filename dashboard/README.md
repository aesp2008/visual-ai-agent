# Dashboard

React + TypeScript + Vite dashboard for browsing recorded activity.

## Run locally

```bash
cd dashboard
npm install
copy .env.example .env
npm run dev
```

Requires the backend running at the URL in `.env` (`VITE_API_BASE_URL`,
defaults to `http://localhost:8000`).

## Features

- **Timeline** — merged, time-ordered feed of browser events, screenshots, and AI-generated summaries
- **Session list** — filter the timeline down to a single browsing session
- **Search** — filter by URL, title, or description substring
- Screenshot thumbnails load directly from the backend's `/screenshots/{id}/image`
