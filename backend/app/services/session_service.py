from datetime import datetime, timezone

from sqlalchemy.orm import Session as DbSession

from app.models import Session as SessionModel


def get_or_create_session(db: DbSession, session_id: str) -> SessionModel:
    """Looks up a session by the client-generated id, creating it on first
    sight. The extension owns id generation (uuid) so the backend never
    needs a create-session round trip before it can start posting events.
    """
    session = db.get(SessionModel, session_id)
    if session is None:
        session = SessionModel(id=session_id)
        db.add(session)
    session.last_seen_at = datetime.now(timezone.utc)
    return session
