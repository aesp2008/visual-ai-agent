from sqlalchemy.orm import Session as DbSession

from app.models import ActivitySummary, Screenshot
from app.services.ocr import extract_text
from app.services.storage import storage_backend


def describe_screenshot(db: DbSession, screenshot: Screenshot) -> ActivitySummary:
    """Generates and persists a semantic description for a captured screenshot.

    Runs OCR against the stored image when Tesseract is available; the
    description itself is still a minimal title/URL heuristic here and is
    replaced by the pluggable local/OpenAI provider in feature/ai-summary,
    which will consume `ocr_text` as one of its inputs.
    """
    ocr_text = None
    try:
        image_bytes = storage_backend.read_bytes(screenshot.storage_path)
        ocr_text = extract_text(image_bytes)
    except FileNotFoundError:
        pass

    description = f"Viewing {screenshot.title or screenshot.url}"

    summary = ActivitySummary(
        session_id=screenshot.session_id,
        screenshot_id=screenshot.id,
        url=screenshot.url,
        title=screenshot.title,
        description=description,
        ocr_text=ocr_text,
        provider="local",
    )
    db.add(summary)
    db.flush()
    return summary
