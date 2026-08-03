# Visual AI Agent

A Chrome extension (Manifest V3) that observes browser activity, periodically captures
the visible tab, extracts a semantic understanding of what's on screen (OCR + rule-based
summarization, with an optional OpenAI provider), and stores everything in a queryable
backend so it can be reviewed on a timeline dashboard.

> **Status: under active development.** This README will grow as each feature lands.
> See `docs/` for architecture, API, schema, and privacy details once available.

## Project structure

```
visual-ai-agent/
  extension/       Chrome extension (Manifest V3): background, content, popup, shared
  backend/         FastAPI backend: REST API, SQLAlchemy models, AI/OCR services
  dashboard/       React + TypeScript + Vite dashboard
  docs/            Architecture, API, schema, privacy docs
  docker/          Container definitions
```

## Quick start

Instructions will be filled in as the extension, backend, and dashboard become runnable.
