from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ActivitySummary(Base):
    """The semantic, human-readable description of what a screenshot shows
    (e.g. "Reading a GitHub repository README"), produced by the pluggable
    AI provider (see app/services/ai/*). One row per screenshot, optionally
    also referencing OCR text extracted from the same image.
    """

    __tablename__ = "activity_summary"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    session_id: Mapped[str] = mapped_column(ForeignKey("sessions.id"), index=True)
    screenshot_id: Mapped[int | None] = mapped_column(ForeignKey("screenshots.id"), nullable=True)

    url: Mapped[str] = mapped_column(String(2048))
    title: Mapped[str] = mapped_column(String(512))
    description: Mapped[str] = mapped_column(Text)
    ocr_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    provider: Mapped[str] = mapped_column(String(20))  # "local" | "openai"

    generated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    session: Mapped["Session"] = relationship(back_populates="activity_summaries")
    screenshot: Mapped["Screenshot | None"] = relationship(back_populates="activity_summary")
