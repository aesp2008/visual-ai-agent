from datetime import datetime

from pydantic import BaseModel


class ScreenshotIn(BaseModel):
    sessionId: str
    tabId: int
    url: str
    title: str
    capturedAt: datetime
    imageDataUrl: str  # data:image/jpeg;base64,...


class ScreenshotOut(BaseModel):
    id: int
    session_id: str
    url: str
    title: str
    storage_path: str
    captured_at: datetime
    description: str | None = None

    class Config:
        from_attributes = True
