import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Session(Base):
    """A contiguous window of browsing activity (see extension's
    sessionManager, which mints a new sessionId after 30 minutes idle).
    Every event, screenshot, and summary belongs to exactly one session,
    which is what the dashboard's "session history" view groups by.
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    last_seen_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    user: Mapped["User"] = relationship(back_populates="sessions")
    browser_events: Mapped[list["BrowserEvent"]] = relationship(
        back_populates="session", cascade="all, delete-orphan"
    )
    screenshots: Mapped[list["Screenshot"]] = relationship(
        back_populates="session", cascade="all, delete-orphan"
    )
    activity_summaries: Mapped[list["ActivitySummary"]] = relationship(
        back_populates="session", cascade="all, delete-orphan"
    )
