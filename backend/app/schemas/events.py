import json
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class BrowserEventIn(BaseModel):
    type: str
    tabId: int | None = None
    windowId: int | None = None
    url: str | None = None
    title: str | None = None
    timestamp: datetime


class UserEventIn(BaseModel):
    type: str
    url: str
    title: str
    timestamp: datetime
    meta: dict[str, str | int | float | bool] | None = None


BROWSER_EVENT_TYPES = {
    "tab_activated",
    "tab_updated",
    "tab_created",
    "tab_removed",
    "navigation_committed",
    "window_focus_changed",
}


class EventsBatchIn(BaseModel):
    sessionId: str
    events: list[BrowserEventIn | UserEventIn]


def classify_source(event_type: str) -> Literal["browser", "user"]:
    return "browser" if event_type in BROWSER_EVENT_TYPES else "user"


def meta_to_json(event: BrowserEventIn | UserEventIn) -> str | None:
    meta = getattr(event, "meta", None)
    return json.dumps(meta) if meta else None


class EventOut(BaseModel):
    id: int
    session_id: str
    source: str
    type: str
    tab_id: int | None
    window_id: int | None
    url: str | None
    title: str | None
    occurred_at: datetime

    class Config:
        from_attributes = True
