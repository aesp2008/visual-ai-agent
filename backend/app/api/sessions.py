from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session as DbSession

from app.database import get_db
from app.models import BrowserEvent, Screenshot
from app.models import Session as SessionModel
from app.schemas.sessions import SessionOut
from app.services.storage import storage_backend

router = APIRouter(tags=["sessions"])


@router.get("/sessions", response_model=list[SessionOut])
def list_sessions(db: DbSession = Depends(get_db)) -> list[SessionOut]:
    sessions = db.scalars(select(SessionModel).order_by(SessionModel.last_seen_at.desc())).all()

    results = []
    for s in sessions:
        event_count = db.scalar(
            select(func.count()).select_from(BrowserEvent).where(BrowserEvent.session_id == s.id)
        )
        screenshot_count = db.scalar(
            select(func.count()).select_from(Screenshot).where(Screenshot.session_id == s.id)
        )
        results.append(
            SessionOut(
                id=s.id,
                started_at=s.started_at,
                last_seen_at=s.last_seen_at,
                event_count=event_count or 0,
                screenshot_count=screenshot_count or 0,
            )
        )
    return results


@router.get("/screenshots/{screenshot_id}/image")
def get_screenshot_image(screenshot_id: int, db: DbSession = Depends(get_db)) -> Response:
    screenshot = db.get(Screenshot, screenshot_id)
    if screenshot is None:
        raise HTTPException(status_code=404, detail="Screenshot not found")

    media_type = "image/jpeg" if screenshot.storage_path.endswith("jpeg") else "image/png"
    return Response(content=storage_backend.read_bytes(screenshot.storage_path), media_type=media_type)
