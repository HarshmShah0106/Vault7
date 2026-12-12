"""Schemas for system health and service information endpoints."""

from datetime import datetime
from typing import Dict

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Response schema for GET /api/v1/health."""

    status: str = Field(..., description="Overall API health status")
    service: str = Field(..., description="Service identifier")
    version: str = Field(..., description="Current application version")
    environment: str = Field(..., description="Deployment environment")
    database: str = Field(..., description="Database connectivity status")
    timestamp: datetime = Field(..., description="UTC timestamp of the check")


class InfoResponse(BaseModel):
    """Response schema for GET /api/v1/info."""

    name: str = Field(..., description="Application name")
    title: str = Field(..., description="Full application title")
    version: str = Field(..., description="Semantic version")
    environment: str = Field(..., description="Runtime environment")
    api_version: str = Field(..., description="API version prefix")
    default_threshold: Dict[str, int] = Field(
        ..., description="Default educational threshold parameters (k, n)"
    )
    configurable_bounds: Dict[str, int] = Field(
        ..., description="Application-level demonstration bounds for (k, n)"
    )
    implemented_capabilities: list[str] = Field(
        ..., description="Capabilities active in the current milestone"
    )
    planned_modules: list[str] = Field(
        ..., description="Modules reserved for upcoming tasks"
    )
