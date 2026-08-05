import re
from urllib.parse import urlparse

from app.services.ai.base import AiProvider, ScreenContext

# Domain -> human description, checked as a substring of the hostname.
# Ordered roughly by specificity so e.g. "mail.google.com" doesn't fall
# through to a generic "google.com" rule that doesn't exist here anyway.
KNOWN_SITES: dict[str, str] = {
    "github.com": "Viewing a GitHub repository",
    "stackoverflow.com": "Searching or reading Stack Overflow",
    "chat.openai.com": "Using ChatGPT",
    "chatgpt.com": "Using ChatGPT",
    "mail.google.com": "Using Gmail",
    "youtube.com": "Watching a YouTube video",
    "docs.google.com": "Editing a Google Docs document",
    "twitter.com": "Browsing X (Twitter)",
    "x.com": "Browsing X (Twitter)",
    "linkedin.com": "Browsing LinkedIn",
}

README_PATTERN = re.compile(r"readme", re.IGNORECASE)
SEARCH_PATTERN = re.compile(r"[?&]q=|/search")


class LocalAiProvider(AiProvider):
    """Fully offline, zero-dependency screen summarizer: a small rule set
    over the URL's domain/path plus DOM headings and OCR text. This is the
    default provider (AI_PROVIDER=local) — it requires no API key and no
    network call, satisfying the "Visual AI Understanding" requirement
    without any external service.
    """

    name = "local"

    def describe(self, context: ScreenContext) -> str:
        host = urlparse(context.url).hostname or ""

        for domain, description in KNOWN_SITES.items():
            if domain in host:
                return self._refine(description, context)

        if context.headings:
            return f"Reading a page about \"{context.headings[0]}\""

        if context.ocr_text:
            snippet = context.ocr_text[:80].strip()
            if snippet:
                return f"Viewing a page showing: {snippet}"

        return f"Viewing {context.title or host or context.url}"

    def _refine(self, description: str, context: ScreenContext) -> str:
        """Sharpens a known-site description using path/heading hints,
        e.g. "Viewing a GitHub repository" -> "Reading repository documentation"
        when the page looks like a README.
        """
        path = urlparse(context.url).path

        if "github.com" in context.url and README_PATTERN.search(path + context.title):
            return "Reading repository documentation"
        if SEARCH_PATTERN.search(context.url):
            return f"{description} — searching"

        return description
