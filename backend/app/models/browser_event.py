from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class BrowserEvent(Base):
    """A single raw activity signal: a tab/navigation/focus change from the
    background worker, or a DOM interaction (click/scroll/key/copy/paste)
    relayed from the content script. Kept as one table with a `type`/`source`
    discriminator rather than separate tables per event type, since they
    share the same shape and are always queried together on the timeline.
    """

    __tablename__ = "browser_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"), index=True)

    source: Mapped[str] = mapped_column(String(20))  # "browser" | "user"
    type: Mapped[str] = mapped_column(String(40), index=True)
    tab_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    window_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    url: Mapped[str | None] = mapped_column(String(2048), nullable=True)
    title: Mapped[str | None] = mapped_column(String(512), nullable=True)
    meta_json: Mapped[str | None] = mapped_column(String(1024), nullable=True)

    occurred_at: Mapped[datetime] = mapped_column(DateTime, index=True)
    received_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    session: Mapped["Session"] = relationship(back_populates="browser_events")
