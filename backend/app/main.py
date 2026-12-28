"""ARCHON FastAPI application entry point."""

import logging
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_v1_router
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.database.migrations import run_migrations


def _configure_logging(log_level: str) -> None:
    """Configure ARCHON application logging without exposing sensitive payloads."""
    numeric_level = getattr(logging, log_level.upper(), logging.INFO)
    archon_logger = logging.getLogger("archon")
    archon_logger.setLevel(numeric_level)
    if not archon_logger.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(
            logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s")
        )
        archon_logger.addHandler(handler)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    """Run Alembic database migrations on startup."""
    run_migrations()
    yield


def create_app() -> FastAPI:
    """Create and configure the ARCHON FastAPI application."""
    settings = get_settings()
    _configure_logging(settings.archon_log_level)

    application = FastAPI(
        title=settings.archon_app_name,
        version=settings.archon_version,
        description="ARCHON — Personal AI Intelligence System",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept"],
    )

    register_exception_handlers(application)
    application.include_router(api_v1_router, prefix="/api/v1")

    @application.get("/", tags=["root"])
    def read_root() -> dict[str, str]:
        return {
            "system": settings.archon_app_name,
            "tagline": "Command Your Digital World.",
            "version": settings.archon_version,
            "health_endpoint": "/api/v1/system/health",
        }

    return application


app = create_app()
