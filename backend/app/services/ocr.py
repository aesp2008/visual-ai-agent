import io
import logging

from PIL import Image

logger = logging.getLogger(__name__)


def extract_text(image_bytes: bytes) -> str | None:
    """Runs Tesseract OCR against a screenshot and returns the extracted
    text, or None if OCR is unavailable/fails.

    Tesseract is a native binary (not a pip package) — pytesseract just
    shells out to it. If it isn't installed on the host, we degrade
    gracefully rather than fail screenshot ingestion: the rule-based
    summarizer in feature/ai-summary falls back to title/URL/DOM heading
    signals when ocr_text is None. See docs/README for install instructions
    per OS (apt/brew/choco).
    """
    try:
        import pytesseract
    except ImportError:
        logger.warning("pytesseract not installed; skipping OCR")
        return None

    try:
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image)
        cleaned = " ".join(text.split())
        return cleaned or None
    except Exception as exc:  # pytesseract raises TesseractNotFoundError, etc.
        logger.warning("OCR extraction failed: %s", exc)
        return None
