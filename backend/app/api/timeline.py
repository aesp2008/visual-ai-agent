from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session as DbSession

from app.database import get_db
from app.models import ActivitySummary, BrowserEvent, Screenshot
from app.schemas.sessions import TimelineItem

router = APIRouter(tags=["timeline"])


@router.get("/timeline", response_model=list[TimelineItem])
def get_timeline(
    session_id: str | None = Query(default=None),
    search: str | None = Query(default=None, description="Case-insensitive match on url/title/description"),
    limit: int = Query(default=200, le=1000),
    db: DbSession = Depends(get_db),
) -> list[TimelineItem]:
    """Merged, time-ordered view across events, screenshots, and AI
    summaries — the single feed the dashboard's timeline renders from.
    """
    items: list[TimelineItem] = []

    event_stmt = select(BrowserEvent)
    if session_id:
        event_stmt = event_stmt.where(BrowserEvent.session_id == session_id)
    for e in db.scalars(event_stmt.order_by(BrowserEvent.occurred_at.desc()).limit(limit)):
        items.append(
            TimelineItem(kind="event", timestamp=e.occurred_at, type=e.type, url=e.url, title=e.title)
        )

    shot_stmt = select(Screenshot)
    if session_id:
        shot_stmt = shot_stmt.where(Screenshot.session_id == session_id)
    for s in db.scalars(shot_stmt.order_by(Screenshot.captured_at.desc()).limit(limit)):
        items.append(
            TimelineItem(
                kind="screenshot",
                timestamp=s.captured_at,
                url=s.url,
                title=s.title,
                screenshot_url=f"/screenshots/{s.id}/image",
            )
        )

    summary_stmt = select(ActivitySummary)
    if session_id:
        summary_stmt = summary_stmt.where(ActivitySummary.session_id == session_id)
    for a in db.scalars(summary_stmt.order_by(ActivitySummary.generated_at.desc()).limit(limit)):
        items.append(
            TimelineItem(
                kind="summary",
                timestamp=a.generated_at,
                url=a.url,
                title=a.title,
                description=a.description,
            )
        )

    if search:
        needle = search.lower()
        items = [
            i
            for i in items
            if needle in (i.url or "").lower()
            or needle in (i.title or "").lower()
            or needle in (i.description or "").lower()
        ]

    items.sort(key=lambda i: i.timestamp, reverse=True)
    return items[:limit]
