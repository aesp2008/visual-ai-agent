from datetime import datetime

from pydantic import BaseModel


class SessionOut(BaseModel):
    id: str
    started_at: datetime
    last_seen_at: datetime
    event_count: int
    screenshot_count: int

    class Config:
        from_attributes = True


class TimelineItem(BaseModel):
    kind: str  # "event" | "screenshot" | "summary"
    timestamp: datetime
    type: str | None = None
    url: str | None = None
    title: str | None = None
    description: str | None = None
    screenshot_url: str | None = None
