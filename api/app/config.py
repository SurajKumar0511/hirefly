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

    # Database (Postgres) — wire up when persistence lands (spec §5.1)
    database_url: str = ""

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
