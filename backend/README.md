# Backend

FastAPI service that ingests browser activity from the extension, stores it,
generates semantic screenshot descriptions, and serves the dashboard's data.

## Run locally

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

No external services required by default: SQLite database and local-disk
screenshot storage are created automatically on first run.

## API

See [`docs/api.md`](../docs/api.md) for the full endpoint reference.

## Tests

```bash
pytest
```
