from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import activity, events, screenshots, sessions, timeline
from app.config import get_settings
from app.database import Base, engine

settings = get_settings()

# Table creation is done at import time rather than via Alembic migrations
# to keep local/demo setup to "pip install && uvicorn app.main:app" — see
# docs/README for how to move to Alembic-managed migrations in production.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Visual AI Agent API",
    description="Ingests browser activity, screenshots, and AI-generated activity summaries.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router)
app.include_router(screenshots.router)
app.include_router(activity.router)
app.include_router(timeline.router)
app.include_router(sessions.router)


@app.get("/health", tags=["health"])
def health() -> dict:
    return {"status": "ok"}
