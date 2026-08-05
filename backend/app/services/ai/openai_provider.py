import logging

from app.config import get_settings
from app.services.ai.base import AiProvider, ScreenContext
from app.services.ai.local_provider import LocalAiProvider

logger = logging.getLogger(__name__)


class OpenAiProvider(AiProvider):
    """Optional provider: enable by setting AI_PROVIDER=openai and
    OPENAI_API_KEY. Uses a plain chat completion over the title/URL/OCR
    text (not a vision call against the raw image) to keep bandwidth and
    cost low — OCR already extracts the on-screen text that matters.
    Falls back to LocalAiProvider on any error so a bad/expired key never
    breaks screenshot ingestion.
    """

    name = "openai"

    def __init__(self) -> None:
        self.settings = get_settings()
        self._fallback = LocalAiProvider()

    def describe(self, context: ScreenContext) -> str:
        try:
            from openai import OpenAI
        except ImportError:
            logger.warning("openai package not installed; falling back to local provider")
            return self._fallback.describe(context)

        if not self.settings.openai_api_key:
            logger.warning("AI_PROVIDER=openai but OPENAI_API_KEY is unset; falling back to local provider")
            return self._fallback.describe(context)

        try:
            client = OpenAI(api_key=self.settings.openai_api_key)
            prompt = self._build_prompt(context)
            response = client.chat.completions.create(
                model=self.settings.openai_model,
                messages=[
                    {
                        "role": "system",
                        "content": "Describe what a browser user is doing in under 10 words, "
                        "e.g. 'Reading GitHub repository documentation'.",
                    },
                    {"role": "user", "content": prompt},
                ],
                max_tokens=30,
                temperature=0.3,
            )
            description = response.choices[0].message.content
            return description.strip() if description else self._fallback.describe(context)
        except Exception as exc:
            logger.warning("OpenAI summarization failed (%s); falling back to local provider", exc)
            return self._fallback.describe(context)

    def _build_prompt(self, context: ScreenContext) -> str:
        parts = [f"URL: {context.url}", f"Title: {context.title}"]
        if context.headings:
            parts.append(f"Headings: {', '.join(context.headings)}")
        if context.ocr_text:
            parts.append(f"On-screen text: {context.ocr_text[:500]}")
        return "\n".join(parts)
