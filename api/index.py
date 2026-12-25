"""Vercel FastAPI entrypoint with startup diagnostics."""

import os
import sys
import traceback

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_BACKEND = os.path.join(_ROOT, "backend")
if _BACKEND not in sys.path:
    sys.path.insert(0, _BACKEND)

try:
    from app.main import app  # noqa: E402
except Exception as exc:
    from fastapi import FastAPI
    from fastapi.responses import JSONResponse

    _err_trace = traceback.format_exc()
    app = FastAPI(title="EnterpriseIQ Startup Diagnostics")

    @app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])
    def startup_error(path: str = ""):
        return JSONResponse(
            status_code=500,
            content={
                "error": "Backend startup failed",
                "detail": str(exc),
                "traceback": _err_trace,
            },
        )

__all__ = ["app"]
