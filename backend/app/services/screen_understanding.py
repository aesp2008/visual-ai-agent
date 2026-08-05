from sqlalchemy.orm import Session as DbSession

from app.models import ActivitySummary, Screenshot
from app.services.ai import ScreenContext, get_provider
from app.services.ocr import extract_text
from app.services.storage import storage_backend


def describe_screenshot(db: DbSession, screenshot: Screenshot) -> ActivitySummary:
    """Generates and persists a semantic description for a captured screenshot.

    Runs OCR against the stored image (when Tesseract is available) and
    feeds the result, along with title/URL, to the active AI provider —
    the local rule-based summarizer by default, or OpenAI when configured
    (see app/services/ai/). This is the "Visual AI Understanding" step:
    it turns a raw screenshot into a short, searchable description.
    """
    ocr_text = None
    try:
        image_bytes = storage_backend.read_bytes(screenshot.storage_path)
        ocr_text = extract_text(image_bytes)
    except FileNotFoundError:
        pass

    provider = get_provider()
    context = ScreenContext(url=screenshot.url, title=screenshot.title, ocr_text=ocr_text)
    description = provider.describe(context)

    summary = ActivitySummary(
        session_id=screenshot.session_id,
        screenshot_id=screenshot.id,
        url=screenshot.url,
        title=screenshot.title,
        description=description,
        ocr_text=ocr_text,
        provider=provider.name,
    )
    db.add(summary)
    db.flush()
    return summary
