import base64
import uuid
from pathlib import Path

from app.config import get_settings

settings = get_settings()


class LocalStorageBackend:
    """Writes screenshots to local disk under SCREENSHOT_STORAGE_DIR.

    Swappable for Supabase Storage (or S3) by implementing the same
    `save(data_url: str) -> str` signature and returning a public URL
    instead of a filesystem path — nothing else in the API layer changes.
    """

    def __init__(self, base_dir: Path | None = None) -> None:
        self.base_dir = base_dir or settings.screenshot_storage_dir
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def save(self, data_url: str) -> str:
        header, _, encoded = data_url.partition(",")
        ext = "jpeg" if "jpeg" in header else "png"
        raw = base64.b64decode(encoded)

        filename = f"{uuid.uuid4()}.{ext}"
        path = self.base_dir / filename
        path.write_bytes(raw)
        return str(path.relative_to(self.base_dir.parent.parent))

    def read_bytes(self, storage_path: str) -> bytes:
        # storage_path is relative to the backend root (see save()).
        backend_root = self.base_dir.parent.parent
        return (backend_root / storage_path).read_bytes()


storage_backend = LocalStorageBackend()
