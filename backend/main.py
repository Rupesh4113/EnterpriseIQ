"""Top-level FastAPI entrypoint for platforms expecting main.py at backend root."""

from app.main import app

__all__ = ["app"]
