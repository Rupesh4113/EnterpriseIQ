"""Application configuration and environment settings."""

import os
from functools import lru_cache
from pydantic_settings import BaseSettings


def _default_db_path() -> str:
    if os.getenv("VERCEL") or os.getenv("AWS_LAMBDA_FUNCTION_NAME"):
        return "/tmp/enterpriseiq.db"
    local_dir = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    if os.access(local_dir, os.W_OK):
        return os.path.join(local_dir, "enterpriseiq.db")
    return "/tmp/enterpriseiq.db"


class Settings(BaseSettings):
    APP_NAME: str = "EnterpriseIQ – Autonomous Business Intelligence Agent"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEMO_MODE: bool = os.getenv("DEMO_MODE", "true").lower() == "true"

    SECRET_KEY: str = os.getenv("SECRET_KEY", "enterpriseiq-dubai-championship-secret-key-change-in-prod")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720"))

    DATABASE_PATH: str = os.getenv("DATABASE_PATH", _default_db_path())
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")

    LLM_API_KEY: str = os.getenv("LLM_API_KEY", "")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-4o-mini")
    LLM_BASE_URL: str = os.getenv("LLM_BASE_URL", "https://api.openai.com/v1")

    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://*.netlify.app",
        "https://*.vercel.app",
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
