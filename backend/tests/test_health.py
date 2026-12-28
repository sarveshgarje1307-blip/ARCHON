"""Tests for ARCHON foundational API endpoints and error handling."""

from collections.abc import Generator

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings
from app.database.base import Base
from app.database.session import get_db
from app.main import create_app


def _make_in_memory_db_override() -> Generator[Session, None, None]:
    test_engine = create_engine(
        "sqlite:///:memory:", connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(bind=test_engine)
    TestingSessionLocal = sessionmaker(
        autocommit=False, autoflush=False, bind=test_engine
    )
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        test_engine.dispose()


class _BrokenSession:
    """Simulated broken SQLAlchemy session for health failure verification."""

    def execute(self, _statement):
        raise SQLAlchemyError("Simulated database outage")


def test_root_endpoint() -> None:
    app = create_app()
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["system"] == "ARCHON"
        assert data["tagline"] == "Command Your Digital World."
        assert data["version"] == "0.1.0"
        assert data["health_endpoint"] == "/api/v1/system/health"


def test_system_health_operational() -> None:
    app = create_app()
    app.dependency_overrides[get_db] = _make_in_memory_db_override

    with TestClient(app) as client:
        response = client.get("/api/v1/system/health")
        assert response.status_code == 200
        assert response.json() == {
            "status": "operational",
            "system": "ARCHON",
            "version": "0.1.0",
            "components": {
                "backend": "online",
                "database": "connected",
            },
        }


def test_system_health_degraded_when_database_fails() -> None:
    app = create_app()

    def _broken_db_override():
        yield _BrokenSession()

    app.dependency_overrides[get_db] = _broken_db_override

    with TestClient(app) as client:
        response = client.get("/api/v1/system/health")
        assert response.status_code == 503
        assert response.json() == {
            "status": "degraded",
            "system": "ARCHON",
            "version": "0.1.0",
            "components": {
                "backend": "online",
                "database": "disconnected",
            },
        }


def test_structured_404_error_response() -> None:
    app = create_app()
    with TestClient(app) as client:
        response = client.get("/api/v1/nonexistent")
        assert response.status_code == 404
        data = response.json()
        assert data["status"] == "error"
        assert data["system"] == "ARCHON"
        assert data["error"]["code"] == "HTTP_404"


def test_settings_defaults_remain_local_first() -> None:
    settings = Settings()
    assert settings.archon_api_host == "127.0.0.1"
    assert settings.database_url.startswith("sqlite:///")
    assert settings.database_url.endswith("storage/database/archon.db")
    assert settings.cors_origins_list == [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
