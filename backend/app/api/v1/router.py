"""Version 1 API router aggregation."""

from fastapi import APIRouter

from app.api.v1.intelligence import router as intelligence_router
from app.api.v1.system import router as system_router

api_v1_router = APIRouter()
api_v1_router.include_router(system_router)
api_v1_router.include_router(intelligence_router)
