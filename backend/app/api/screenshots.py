from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DbSession

from app.database import get_db
from app.models import Screenshot
from app.schemas.screenshots import ScreenshotIn, ScreenshotOut
from app.services.screen_understanding import describe_screenshot
from app.services.session_service import get_or_create_session
from app.services.storage import storage_backend

router = APIRouter(tags=["screenshots"])


@router.post("/screenshots", status_code=201, response_model=ScreenshotOut)
def ingest_screenshot(payload: ScreenshotIn, db: DbSession = Depends(get_db)) -> Screenshot:
    get_or_create_session(db, payload.sessionId)

    storage_path = storage_backend.save(payload.imageDataUrl)

    screenshot = Screenshot(
        session_id=payload.sessionId,
        tab_id=payload.tabId,
        url=payload.url,
        title=payload.title,
        storage_path=storage_path,
        captured_at=payload.capturedAt,
        received_at=datetime.now(timezone.utc),
    )
    db.add(screenshot)
    db.flush()  # assigns screenshot.id before the summary references it

    summary = describe_screenshot(db, screenshot)

    db.commit()
    db.refresh(screenshot)

    result = ScreenshotOut.model_validate(screenshot)
    result.description = summary.description if summary else None
    return result
