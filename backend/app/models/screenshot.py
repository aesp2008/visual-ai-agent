from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Screenshot(Base):
    """Metadata for a periodically captured visible-tab screenshot.

    The image itself is written to disk (or Supabase Storage in production —
    see app/services/storage.py) rather than stored as a DB blob; this row
    holds the path/URL plus everything needed to render it on the timeline
    without touching the file.
    """

    __tablename__ = "screenshots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"), index=True)

    tab_id: Mapped[int] = mapped_column(Integer)
    url: Mapped[str] = mapped_column(String(2048))
    title: Mapped[str] = mapped_column(String(512))
    storage_path: Mapped[str] = mapped_column(String(1024))

    captured_at: Mapped[datetime] = mapped_column(DateTime, index=True)
    received_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    session: Mapped["Session"] = relationship(back_populates="screenshots")
    activity_summary: Mapped["ActivitySummary | None"] = relationship(
        back_populates="screenshot", uselist=False
    )
