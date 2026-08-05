from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DbSession

from app.database import get_db
from app.models import ActivitySummary
from app.schemas.activity import ActivitySummaryIn, ActivitySummaryOut
from app.services.session_service import get_or_create_session

router = APIRouter(tags=["activity"])


@router.post("/activity", status_code=201, response_model=ActivitySummaryOut)
def ingest_activity_summary(
    payload: ActivitySummaryIn, db: DbSession = Depends(get_db)
) -> ActivitySummary:
    """Accepts an externally computed activity summary. Used for
    client-supplied or manually curated summaries; screenshots posted via
    POST /screenshots already trigger automatic summarization server-side.
    """
    get_or_create_session(db, payload.sessionId)

    summary = ActivitySummary(
        session_id=payload.sessionId,
        url=payload.url,
        title=payload.title,
        description=payload.description,
        provider=payload.provider,
    )
    db.add(summary)
    db.commit()
    db.refresh(summary)
    return summary
