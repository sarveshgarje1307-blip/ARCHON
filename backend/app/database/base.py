"""SQLAlchemy declarative base for ARCHON models."""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base class for all ARCHON ORM models."""
