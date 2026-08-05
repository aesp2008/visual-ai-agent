from sqlalchemy.orm import Session as DbSession

from app.models import ActivitySummary, Screenshot


def describe_screenshot(db: DbSession, screenshot: Screenshot) -> ActivitySummary:
    """Generates and persists a semantic description for a captured screenshot.

    This is currently a minimal title/URL heuristic so the ingestion
    pipeline is runnable end-to-end; feature/ocr adds real text extraction
    from the image and feature/ai-summary replaces this with the pluggable
    local/OpenAI provider architecture.
    """
    description = f"Viewing {screenshot.title or screenshot.url}"

    summary = ActivitySummary(
        session_id=screenshot.session_id,
        screenshot_id=screenshot.id,
        url=screenshot.url,
        title=screenshot.title,
        description=description,
        provider="local",
    )
    db.add(summary)
    db.flush()
    return summary
