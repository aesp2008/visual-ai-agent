from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class ScreenContext:
    """Everything an AI provider might use to describe what's on screen.
    Fields are optional because not every input is always available
    (e.g. ocr_text is None when Tesseract isn't installed).
    """

    url: str
    title: str
    ocr_text: str | None = None
    headings: list[str] | None = None


class AiProvider(ABC):
    """Common interface every screen-understanding provider implements.
    Swapping providers (local <-> OpenAI) is a one-line change in
    get_provider() — nothing in app/api or app/services/screen_understanding
    needs to know which implementation is active.
    """

    name: str

    @abstractmethod
    def describe(self, context: ScreenContext) -> str:
        """Returns a short, human-readable description of the screen."""
        raise NotImplementedError
