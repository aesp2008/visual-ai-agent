from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DbSession

from app.database import get_db
from app.models import BrowserEvent
from app.schemas.events import EventsBatchIn, classify_source, meta_to_json
from app.services.session_service import get_or_create_session

router = APIRouter(tags=["events"])


@router.post("/events", status_code=201)
def ingest_events(payload: EventsBatchIn, db: DbSession = Depends(get_db)) -> dict:
    get_or_create_session(db, payload.sessionId)

    rows = [
        BrowserEvent(
            session_id=payload.sessionId,
            source=classify_source(event.type),
            type=event.type,
            tab_id=getattr(event, "tabId", None),
            window_id=getattr(event, "windowId", None),
            url=event.url,
            title=event.title,
            meta_json=meta_to_json(event),
            occurred_at=event.timestamp,
            received_at=datetime.now(timezone.utc),
        )
        for event in payload.events
    ]
    db.add_all(rows)
    db.commit()

    return {"stored": len(rows)}
