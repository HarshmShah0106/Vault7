"""Top-level router for API v1."""

from fastapi import APIRouter

from app.api.v1.endpoints import lab, system

api_router = APIRouter()
api_router.include_router(system.router)
api_router.include_router(lab.router)
