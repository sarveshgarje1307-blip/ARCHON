"""System endpoints for ARCHON API v1."""

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.responses import HealthResponse, SystemComponents
from app.database.session import check_database_health, get_db

router = APIRouter(prefix="/system", tags=["system"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Check ARCHON system and component health",
)
def get_system_health(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> JSONResponse:
    """Return real-time backend and database health status."""
    db_connected = check_database_health(db)
    overall_status = "operational" if db_connected else "degraded"
    db_status = "connected" if db_connected else "disconnected"

    payload = HealthResponse(
        status=overall_status,
        system=settings.archon_app_name,
        version=settings.archon_version,
        components=SystemComponents(
            backend="online",
            database=db_status,
        ),
    )

    http_status = (
        status.HTTP_200_OK if db_connected else status.HTTP_503_SERVICE_UNAVAILABLE
    )
    return JSONResponse(status_code=http_status, content=payload.model_dump())
