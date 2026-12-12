"""Application configuration loaded from environment variables."""

from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed application settings for Vault7."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = Field(default="Vault7", description="Application name")
    app_env: str = Field(default="development", description="Runtime environment")
    app_version: str = Field(default="0.1.0", description="Application semantic version")
    debug: bool = Field(default=False, description="Enable debug mode")
    log_level: str = Field(default="INFO", description="Logging level")

    backend_host: str = Field(default="127.0.0.1", description="Bind host")
    backend_port: int = Field(default=8000, description="Bind port")

    cors_origins: List[str] = Field(
        default=["http://localhost:5173", "http://127.0.0.1:5173"],
        description="Allowed CORS origins for frontend development",
    )

    database_url: str = Field(
        default="postgresql+psycopg://vault7_user:replace_with_local_dev_password@localhost:5432/vault7_dev",
        description="SQLAlchemy database connection string",
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
