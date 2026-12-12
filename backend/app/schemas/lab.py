"""Schemas for educational mathematical laboratory verification endpoints."""

from typing import List, Optional

from pydantic import BaseModel, Field


class SymbolicPolynomialRequest(BaseModel):
    """Request schema for symbolic polynomial verification (synthetic data only)."""

    coefficients: List[float] = Field(
        ...,
        min_length=1,
        max_length=100,
        description="Polynomial coefficients [a_0, a_1, ..., a_d] where a_0 is the synthetic secret",
    )
    x_values: List[float] = Field(
        default_factory=lambda: [1.0, 2.0, 3.0],
        max_length=100,
        description="Distinct nonzero x-coordinates to evaluate",
    )
    prime_modulus: Optional[int] = Field(
        default=None,
        ge=2,
        description="Optional educational prime modulus for finite-field evaluation",
    )


class EvaluatedPoint(BaseModel):
    """Single evaluated coordinate pair."""

    x: float
    y: float


class SymbolicPolynomialResponse(BaseModel):
    """Symbolic and exact educational evaluation result."""

    symbolic_expression: str
    actual_degree: int
    intercept_at_zero: float
    points: List[EvaluatedPoint]
    finite_field_points: Optional[List[EvaluatedPoint]] = None
