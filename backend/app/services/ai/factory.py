from functools import lru_cache

from app.config import get_settings
from app.services.ai.base import AiProvider
from app.services.ai.local_provider import LocalAiProvider


@lru_cache
def get_provider() -> AiProvider:
    """Selects the active AI provider from AI_PROVIDER. Defaults to the
    local, fully offline provider — OpenAI is opt-in via config, not code.
    """
    settings = get_settings()

    if settings.ai_provider == "openai":
        from app.services.ai.openai_provider import OpenAiProvider

        return OpenAiProvider()

    return LocalAiProvider()
