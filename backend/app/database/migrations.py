"""Alembic migration runner supporting safe adoption of existing databases."""

from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect

from app.core.config import BACKEND_DIR, get_settings
from app.database.session import _ensure_sqlite_directory

BASELINE_REVISION = "0001_initial_schema"
_BASELINE_TABLES = {"conversations", "conversation_messages", "operational_events"}


def build_alembic_config(database_url: str | None = None) -> Config:
    """Construct an Alembic Config pointing to backend/alembic.ini."""
    alembic_ini = BACKEND_DIR / "alembic.ini"
    cfg = Config(str(alembic_ini))
    cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    resolved_url = database_url or get_settings().database_url
    cfg.set_main_option("sqlalchemy.url", resolved_url)
    return cfg


def run_migrations(database_url: str | None = None) -> None:
    """Upgrade the target database safely to Alembic head.

    If an existing SQLite database already contains the baseline tables without
    an `alembic_version` table, stamp it at `0001_initial_schema` before
    upgrading to `head` so existing rows are preserved.
    """
    resolved_url = database_url or get_settings().database_url
    _ensure_sqlite_directory(resolved_url)
    cfg = build_alembic_config(resolved_url)

    probe_engine = create_engine(resolved_url)
    try:
        inspector = inspect(probe_engine)
        existing_tables = set(inspector.get_table_names())
    finally:
        probe_engine.dispose()

    has_alembic_version = "alembic_version" in existing_tables
    has_baseline_tables = _BASELINE_TABLES.issubset(existing_tables)

    if not has_alembic_version and has_baseline_tables:
        command.stamp(cfg, BASELINE_REVISION)

    command.upgrade(cfg, "head")
