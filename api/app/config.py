"""Centralized settings (spec §5.1, §6.2). Read from environment / .env."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # CORS — the deployed frontend origin(s), comma-separated.
    cors_origins: str = "http://localhost:3000"

    # LLM gateway
    anthropic_api_key: str = ""
    llm_model: str = "claude-sonnet-4-6"  # cost-balanced default for tailoring
    # Cheap, fast model for high-volume / low-stakes calls (resume parse refinement).
    llm_model_cheap: str = "claude-haiku-4-5-20251001"

    # Database — SQLite file by default so it runs out of the box; set DATABASE_URL
    # to a Postgres URL in production (Neon/Supabase/RDS).
    database_url: str = "sqlite:///./hirefly.db"

    # Auth (JWT). CHANGE jwt_secret in production via env.
    jwt_secret: str = "dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7  # 7 days

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
