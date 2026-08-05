from datetime import datetime

from pydantic import BaseModel


class ActivitySummaryIn(BaseModel):
    sessionId: str
    url: str
    title: str
    description: str
    provider: str = "local"


class ActivitySummaryOut(BaseModel):
    id: int
    session_id: str
    url: str
    title: str
    description: str
    provider: str
    generated_at: datetime

    class Config:
        from_attributes = True
