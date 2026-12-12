"""Educational mathematical laboratory endpoints powered by SymPy.

All inputs and outputs are strictly synthetic educational demonstrations.
Interactive slider rendering happens client-side in TypeScript to avoid
unnecessary API traffic; this endpoint provides optional symbolic verification.
"""

from typing import List, Optional

import sympy as sp
from fastapi import APIRouter, status

from app.core.exceptions import Vault7Exception
from app.schemas.lab import (
    EvaluatedPoint,
    SymbolicPolynomialRequest,
    SymbolicPolynomialResponse,
)

router = APIRouter(prefix="/lab", tags=["Educational Lab"])


@router.post(
    "/verify-polynomial",
    response_model=SymbolicPolynomialResponse,
    summary="Symbolic polynomial verification (educational)",
    description="Uses SymPy to expand and evaluate a synthetic polynomial.",
)
async def verify_polynomial(
    payload: SymbolicPolynomialRequest,
) -> SymbolicPolynomialResponse:
    """Verify a synthetic polynomial symbolically using SymPy."""
    x_sym = sp.Symbol("x")
    expr = sp.Integer(0)
    for power, coef in enumerate(payload.coefficients):
        expr += sp.nsimplify(coef, rational=False) * (x_sym**power)

    poly = sp.Poly(expr, x_sym) if expr != 0 else None
    actual_degree = int(poly.degree()) if poly is not None else 0
    intercept = float(expr.subs(x_sym, 0))

    points: List[EvaluatedPoint] = []
    for xv in payload.x_values:
        if xv == 0:
            raise Vault7Exception(
                "Share evaluation coordinates must be nonzero (x = 0 is reserved for the secret).",
                code="INVALID_SHARE_COORDINATE",
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        points.append(EvaluatedPoint(x=float(xv), y=float(expr.subs(x_sym, xv))))

    ff_points: Optional[List[EvaluatedPoint]] = None
    if payload.prime_modulus is not None:
        p = payload.prime_modulus
        if not sp.isprime(p):
            raise Vault7Exception(
                f"Modulus {p} must be a prime number to form a finite field GF(p).",
                code="INVALID_PRIME_MODULUS",
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        ff_points = [
            EvaluatedPoint(
                x=float(int(xv) % p),
                y=float(int(round(float(expr.subs(x_sym, int(xv))))) % p),
            )
            for xv in payload.x_values
        ]

    return SymbolicPolynomialResponse(
        symbolic_expression=f"f(x) = {sp.sstr(expr)}",
        actual_degree=actual_degree,
        intercept_at_zero=intercept,
        points=points,
        finite_field_points=ff_points,
    )
