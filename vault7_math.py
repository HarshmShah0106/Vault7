"""Pure mathematical engine for Vault7 (educational and finite-field Shamir operations).

All real-number curve operations are strictly for educational visualization.
Finite-field operations use exact modular arithmetic modulo prime p.
"""

from fractions import Fraction
from math import prod
from secrets import randbelow
from typing import Iterable, List, Optional, Sequence, Tuple, Union

Number = Union[int, Fraction]
Point = Tuple[int, Number]


def evaluate(coeffs: Sequence[Number], x: Number, p: Optional[int] = None) -> Number:
    """Evaluate polynomial c[0] + c[1]*x + ... + c[d]*x^d using Horner's method."""
    y: Number = 0
    for a in reversed(coeffs):
        y = y * x + a
        if p is not None:
            y %= p
    return y


def interpolate(
    points: Sequence[Tuple[Number, Number]],
    x: Number = 0,
    p: Optional[int] = None,
) -> Number:
    """Evaluate the Lagrange interpolating polynomial through `points` at `x`."""
    if not points:
        raise ValueError("At least one point is required for interpolation")

    seen = {pt_x if p is None else int(pt_x) % p for pt_x, _ in points}
    if len(seen) != len(points):
        raise ValueError("Distinct coordinates required")

    if p is None:
        total = Fraction(0)
        x_frac = Fraction(x)
        for bx, by in points:
            bx_frac = Fraction(bx)
            basis = Fraction(1)
            for ax, _ in points:
                if ax != bx:
                    ax_frac = Fraction(ax)
                    basis *= (x_frac - ax_frac) / (bx_frac - ax_frac)
            total += Fraction(by) * basis
        return total

    total_mod = 0
    x_mod = int(x) % p
    for bx, by in points:
        bx_mod = int(bx) % p
        by_mod = int(by) % p
        num = 1
        den = 1
        for ax, _ in points:
            ax_mod = int(ax) % p
            if ax_mod != bx_mod:
                num = (num * (x_mod - ax_mod)) % p
                den = (den * (bx_mod - ax_mod)) % p
        basis_mod = (num * pow(den, -1, p)) % p
        total_mod = (total_mod + by_mod * basis_mod) % p
    return total_mod


def reconstruct(
    points: Sequence[Tuple[int, Number]],
    k: int,
    p: Optional[int] = None,
) -> Number:
    """Reconstruct f(0) from at least k distinct shares and verify extra shares."""
    if len(points) < k:
        raise ValueError("Insufficient shares")
    if len({x for x, _ in points}) != len(points):
        raise ValueError("Duplicate shares")

    basis = points[:k]
    for x, y in points[k:]:
        if interpolate(basis, x, p) != y:
            raise ValueError("Inconsistent shares")
    return interpolate(basis, 0, p)


def prime_after(n: int) -> int:
    """Return the smallest prime strictly greater than n."""
    candidate = max(2, int(n) + 1)
    while any(candidate % d == 0 for d in range(2, int(candidate**0.5) + 1)):
        candidate += 1
    return candidate


def demo(k: int, n: int, s: int) -> List[Fraction]:
    """Generate an educational real-number polynomial of degree k - 1.

    Curated per low degree so linear (k=2), quadratic (k=3), cubic (k=4),
    and quartic (k=5) examples display clear, unmistakable geometry.
    """
    if k < 2 or k > n:
        raise ValueError("Threshold must satisfy 2 <= k <= n")

    if k == 2:
        # Clear non-zero linear slope
        return [Fraction(s), Fraction(3, 2)]

    if k == 3:
        # Place vertex comfortably inside [1.8, 3.0] with strong parabolic curvature
        vertex_x = Fraction(min(max(n, 3), 6), 2)
        a2 = Fraction(4, 5)
        a1 = -2 * a2 * vertex_x
        return [Fraction(s), a1, a2]

    if k == 4:
        # Clear cubic curve with turning points in the share region
        return [Fraction(s), Fraction(-9, 2), Fraction(21, 10), Fraction(-1, 4)]

    if k == 5:
        # Clear quartic curve for 5-of-7 default
        return [
            Fraction(s),
            Fraction(6, 5),
            Fraction(-11, 20),
            Fraction(7, 50),
            Fraction(-3, 200),
        ]

    return (
        [Fraction(s)]
        + [Fraction((-1) ** i * 2, max(2, n) ** i) for i in range(1, k - 1)]
        + [Fraction(12, max(2, n) ** (k - 1))]
    )


def field(k: int, p: int, s: int) -> List[int]:
    """Sample a degree <= k - 1 polynomial uniformly over GF(p).

    Does not force the highest coefficient to be nonzero, preserving uniform
    cryptographic distribution over GF(p).
    """
    if k < 2:
        raise ValueError("Threshold k must be at least 2")
    return [int(s) % p] + [randbelow(p) for _ in range(k - 1)]


def alternative(
    coeffs: Sequence[Number],
    ids: Sequence[int],
    x: Number,
    target_s: Number,
) -> Fraction:
    """Backward-compatible helper evaluating a candidate polynomial with intercept target_s."""
    if not ids:
        return Fraction(target_s)
    return Fraction(evaluate(coeffs, x)) + Fraction(
        Fraction(target_s) - Fraction(coeffs[0]),
        prod(-i for i in ids),
    ) * prod(Fraction(x) - i for i in ids)


def independent_candidate_targets(
    selected_points: Sequence[Tuple[int, Number]],
    count: int = 4,
) -> List[Fraction]:
    """Choose candidate intercepts independently of the hidden original secret.

    Uses only the selected share values (or a fixed baseline when empty) so
    displayed candidate intercepts never leak the hidden secret through symmetry.
    """
    if not selected_points:
        return [Fraction(v) for v in (1, 5, 10, 15)[:count]]

    ys = [float(y) for _, y in selected_points]
    center = sum(ys) / len(ys)
    span = max(8.0, (max(ys) - min(ys)) * 1.4)
    offsets = (-0.85, -0.35, 0.35, 0.85)[:count]
    return [Fraction(round((center + f * span) * 2), 2) for f in offsets]


def candidate_polynomial_from_shares(
    selected_points: Sequence[Tuple[int, Number]],
    target_s: Number,
    x: Number,
    k: Optional[int] = None,
    variant_index: int = 0,
) -> Fraction:
    """Construct a valid candidate polynomial of degree <= k - 1 passing through
    (0, target_s) and every selected share, using ONLY selected_points.

    Formula:
      Q(x) = I_m(x) + x * prod_{i=1..m}(x - x_i) * R(x)
    where I_m(x) interpolates (0, target_s) and the m selected shares, and
    R(x) has degree (k - 1) - (m + 1) = k - m - 2 when m <= k - 2, yielding
    a genuine degree k - 1 polynomial (even when m = 0).
    """
    pts: List[Tuple[Number, Number]] = [(0, Fraction(target_s))] + [
        (int(px), Fraction(py)) for px, py in selected_points
    ]
    x_frac = Fraction(x)
    base = Fraction(interpolate(pts, x_frac))

    m = len(selected_points)
    if k is None or m >= k - 1:
        return base

    # Vanishing factor V(x) = x * prod(x - x_i) has degree m + 1
    vanishing = x_frac * prod(x_frac - int(px) for px, _ in selected_points)
    rem_deg = (k - 1) - (m + 1)
    if rem_deg < 0:
        return base

    # Independent bounded R(x) of degree rem_deg with nonzero leading coefficient
    scales = (Fraction(-1, 6), Fraction(1, 7), Fraction(-1, 8), Fraction(1, 5))
    lead = scales[variant_index % len(scales)]
    if rem_deg == 0:
        r_val = lead
    else:
        # Gently damped higher-order R(x) so curves stay visually clear
        damped_lead = lead / Fraction(2**rem_deg)
        r_val = damped_lead * (x_frac**rem_deg) + (Fraction(1, 4) if variant_index % 2 == 0 else Fraction(-1, 4))
    return base + vanishing * r_val


def locked_domain(
    selected_ids: Sequence[int],
    k: int,
    n: int,
) -> Tuple[float, float]:
    """Compute [x_min, x_max] for locked scenarios using only public (k, n) and selected_ids."""
    max_id = max(selected_ids) if selected_ids else min(n, k + 1)
    x_min = -1.0 if k == 3 else -0.6
    x_max = float(max(min(n, k + 1) + 0.8, max_id + 1.0))
    return round(x_min, 2), round(min(x_max, float(max(6, n + 1.0))), 2)


def adaptive_domain(
    selected_ids: Sequence[int],
    k: int,
    n: int,
    coeffs: Optional[Sequence[Number]] = None,
) -> Tuple[float, float]:
    """Compute [x_min, x_max] framing x=0, selected shares, and quadratic vertex."""
    max_id = max(selected_ids) if selected_ids else min(n, k + 1)
    x_min = -1.2 if k == 3 else -0.8
    x_max = float(max(k + 1.5, max_id + 1.2))

    if k == 3 and coeffs is not None and len(coeffs) >= 3 and coeffs[2] != 0:
        vertex_x = float(-Fraction(coeffs[1]) / (2 * Fraction(coeffs[2])))
        if -3.0 <= vertex_x <= 10.0:
            x_min = min(x_min, vertex_x - 1.8)
            x_max = max(x_max, vertex_x + 2.2)

    return round(x_min, 2), round(min(x_max, float(max(8, n + 1.5))), 2)
