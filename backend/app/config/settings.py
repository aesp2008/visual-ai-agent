from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Centralized, environment-driven configuration.

    Defaults are chosen so the backend runs with zero external setup
    (SQLite file, local-disk screenshot storage, local AI provider).
    """

    database_url: str = f"sqlite:///{BACKEND_ROOT / 'data' / 'visual_ai_agent.db'}"
    screenshot_storage_dir: Path = BACKEND_ROOT / "storage" / "screenshots"

    ai_provider: str = "local"  # "local" or "openai"
    openai_api_key: str | None = None
    openai_model: str = "gpt-4.1"

    cors_origins: str = "http://localhost:5173,http://localhost:8000"

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
