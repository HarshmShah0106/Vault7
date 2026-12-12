"""System health and service metadata endpoints."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import get_settings
from app.database.session import check_database_status
from app.schemas.system import HealthResponse, InfoResponse

router = APIRouter(tags=["System"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Service health check",
    description="Returns real-time API status and database connectivity state.",
)
async def get_health() -> HealthResponse:
    """Return service health and database reachability."""
    settings = get_settings()
    db_status = check_database_status()
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        database=db_status,
        timestamp=datetime.now(timezone.utc),
    )


@router.get(
    "/info",
    response_model=InfoResponse,
    summary="Service and architecture information",
    description="Returns factual metadata about the Vault7 backend milestone and bounds.",
)
async def get_info() -> InfoResponse:
    """Return factual application metadata and current milestone capabilities."""
    settings = get_settings()
    return InfoResponse(
        name=settings.app_name,
        title="Vault7 — Dynamic Threshold Cryptographic Master Vault",
        version=settings.app_version,
        environment=settings.app_env,
        api_version="v1",
        default_threshold={"k": 5, "n": 7},
        configurable_bounds={"min_k": 2, "max_n": 100},
        implemented_capabilities=[
            "health_check",
            "service_info",
            "structured_logging",
            "centralized_exception_handling",
            "alembic_migration_ready",
        ],
        planned_modules=[
            "cryptography",
            "mathematics",
            "authentication",
            "vault",
            "audit",
        ],
    )
