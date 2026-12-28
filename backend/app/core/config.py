"""ARCHON configuration management."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_ROOT = BACKEND_DIR.parent
STORAGE_DIR = PROJECT_ROOT / "storage"
DEFAULT_DB_PATH = STORAGE_DIR / "database" / "archon.db"


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env."""

    model_config = SettingsConfigDict(
        env_file=str(PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    archon_app_name: str = Field(default="ARCHON")
    archon_env: str = Field(default="development")
    archon_version: str = Field(default="0.1.0")
    archon_debug: bool = Field(default=False)

    archon_api_host: str = Field(default="127.0.0.1")
    archon_api_port: int = Field(default=8000)
    archon_log_level: str = Field(default="INFO")
    archon_cors_origins: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173"
    )

    archon_database_url: str = Field(default="")

    archon_ai_provider: str = Field(default="")
    archon_ai_api_key: str = Field(default="")

    @property
    def database_url(self) -> str:
        """Return configured database URL or the default local SQLite path."""
        if self.archon_database_url.strip():
            return self.archon_database_url.strip()
        return f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"

    @property
    def cors_origins_list(self) -> list[str]:
        """Parse comma-separated CORS origins into a clean list."""
        return [
            origin.strip()
            for origin in self.archon_cors_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
