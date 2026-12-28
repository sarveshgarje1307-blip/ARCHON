"""Structured API response schemas for ARCHON."""

from typing import Any

from pydantic import BaseModel


class ErrorDetail(BaseModel):
    """Detailed error payload."""

    code: str
    message: str
    details: Any | None = None


class ErrorResponse(BaseModel):
    """Standardized error response envelope."""

    status: str = "error"
    system: str = "ARCHON"
    error: ErrorDetail


class SystemComponents(BaseModel):
    """Live component status map."""

    backend: str
    database: str


class HealthResponse(BaseModel):
    """System health check response."""

    status: str
    system: str
    version: str
    components: SystemComponents
