"""Reproducible SVG graph generator for Vault7 README and documentation.

Generates:
  - docs/assets/vault7-banner.svg
  - 110 individual share-count scenario SVGs across all 18 (k, n) configurations
    where 2 <= n <= 7 and 2 <= k <= min(n, 5)
  - 18 per-configuration overview SVGs (including 8-panel 5-of-7 centerpiece)
  - Analytical SVGs (degree comparison, threshold progression, fault tolerance,
    configuration heatmap, combination distribution, finite-field GF(17),
    possible secrets before/after, and 4-vs-5 comparison)

Usage:
  python scripts/generate_readme_graphs.py
"""

from __future__ import annotations

import html
import math
from fractions import Fraction
from pathlib import Path
import sys
from typing import Dict, List, Sequence, Tuple

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from vault7_math import (  # noqa: E402
    adaptive_domain,
    candidate_polynomial_from_shares,
    demo,
    evaluate,
    independent_candidate_targets,
    interpolate,
    reconstruct,
)

DOCS_ASSETS = ROOT / "docs" / "assets"
GRAPHS_DIR = ROOT / "docs" / "graphs"
CONFIGS_DIR = GRAPHS_DIR / "configurations"

# Consistent deterministic synthetic secret for reproducible documentation
SYNTHETIC_SECRET = 7
CANDIDATE_COLORS = ["#818CF8", "#38BDF8", "#A78BFA", "#F472B6"]

CONFIGURATIONS: List[Tuple[int, int]] = [
    (k, n) for n in range(2, 8) for k in range(2, min(n, 5) + 1)
]


def _svg_header(width: int, height: int, title: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" role="img" aria-label="{html.escape(title)}">\n'
        f'  <defs>\n'
        f'    <radialGradient id="v7Glow" cx="18%" cy="10%" r="85%">\n'
        f'      <stop offset="0%" stop-color="#818CF8" stop-opacity="0.16"/>\n'
        f'      <stop offset="55%" stop-color="#38BDF8" stop-opacity="0.05"/>\n'
        f'      <stop offset="100%" stop-color="#080C14" stop-opacity="0"/>\n'
        f'    </radialGradient>\n'
        f'    <clipPath id="plotClip">\n'
        f'      <rect x="64" y="64" width="{width - 96}" height="{height - 118}" rx="8"/>\n'
        f'    </clipPath>\n'
        f'  </defs>\n'
        f'  <rect width="{width}" height="{height}" rx="16" fill="#080C14"/>\n'
        f'  <rect width="{width}" height="{height}" rx="16" fill="url(#v7Glow)"/>\n'
        f'  <rect x="1" y="1" width="{width - 2}" height="{height - 2}" rx="15" '
        f'fill="none" stroke="#94A3B8" stroke-opacity="0.16"/>\n'
    )


def _map_x(x: float, x_min: float, x_max: float, left: float, plot_w: float) -> float:
    return left + ((x - x_min) / (x_max - x_min)) * plot_w


def _map_y(y: float, y_min: float, y_max: float, top: float, plot_h: float) -> float:
    return top + plot_h - ((y - y_min) / (y_max - y_min)) * plot_h


def _polyline_points(
    xs: Sequence[float],
    ys: Sequence[float],
    x_min: float,
    x_max: float,
    y_min: float,
    y_max: float,
    left: float,
    top: float,
    plot_w: float,
    plot_h: float,
) -> str:
    pts = []
    for x, y in zip(xs, ys):
        px = _map_x(x, x_min, x_max, left, plot_w)
        py = _map_y(max(y_min - 50, min(y_max + 50, y)), y_min, y_max, top, plot_h)
        pts.append(f"{px:.1f},{py:.1f}")
    return " ".join(pts)


def render_banner_svg() -> str:
    w, h = 1200, 260
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="Vault7 Dynamic Threshold Cryptography Banner">
  <defs>
    <radialGradient id="bannerGlowA" cx="15%" cy="20%" r="70%">
      <stop offset="0%" stop-color="#818CF8" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#080C14" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bannerGlowB" cx="85%" cy="80%" r="65%">
      <stop offset="0%" stop-color="#34D399" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#080C14" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="{w}" height="{h}" rx="20" fill="#080C14"/>
  <rect width="{w}" height="{h}" rx="20" fill="url(#bannerGlowA)"/>
  <rect width="{w}" height="{h}" rx="20" fill="url(#bannerGlowB)"/>
  <rect x="1" y="1" width="{w - 2}" height="{h - 2}" rx="19" fill="none" stroke="#94A3B8" stroke-opacity="0.18"/>

  <!-- Subtle decorative mathematical curve on right -->
  <path d="M 760 195 Q 880 55 980 140 T 1150 65" fill="none" stroke="#818CF8" stroke-opacity="0.35" stroke-width="2.5"/>
  <path d="M 760 150 Q 880 95 980 140 T 1150 110" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1.8" stroke-dasharray="6 5"/>
  <circle cx="880" cy="110" r="5" fill="#60A5FA"/>
  <circle cx="980" cy="140" r="5" fill="#60A5FA"/>
  <circle cx="1065" cy="112" r="5" fill="#60A5FA"/>
  <polygon points="760,187 767,195 760,203 753,195" fill="#FBBF24"/>

  <!-- Shield Emblem -->
  <g transform="translate(56, 66)">
    <rect width="64" height="64" rx="16" fill="#101827" stroke="#818CF8" stroke-opacity="0.45"/>
    <path d="M32 14 L48 21 V33 C48 43 40 50 32 53 C24 50 16 43 16 33 V21 Z" fill="none" stroke="#818CF8" stroke-width="2.2"/>
    <circle cx="32" cy="33" r="4.5" fill="#34D399"/>
  </g>

  <text x="142" y="96" fill="#F1F5F9" font-family="Inter, Segoe UI, sans-serif" font-size="38" font-weight="700" letter-spacing="-0.02em">Vault7</text>
  <text x="142" y="130" fill="#94A3B8" font-family="Inter, Segoe UI, sans-serif" font-size="18" font-weight="400">Dynamic Threshold Cryptographic Master Vault &amp; Shamir Visualizer</text>
  <text x="56" y="198" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="14">f(x) = S + a1*x + ... + a(k-1)*x^(k-1)   |   2 &lt;= k &lt;= n &lt;= 100   |   GF(p) &amp; Lagrange</text>
</svg>
"""


def render_scenario_svg(k: int, n: int, m: int) -> str:
    """Render an accurate SVG for (k, n) with m selected shares (0 <= m <= n)."""
    w, h = 760, 440
    left, top = 64.0, 64.0
    plot_w, plot_h = float(w - 96), float(h - 118)

    coeffs = demo(k, n, SYNTHETIC_SECRET)
    selected_ids = list(range(1, m + 1))
    selected_pts = [(x, evaluate(coeffs, x)) for x in selected_ids]
    x_min, x_max = adaptive_domain(selected_ids, k, n, coeffs)
    xs = np.linspace(x_min, x_max, 180)

    ready = m >= k
    y_vals: List[float] = [float(y) for _, y in selected_pts]
    curves: List[Tuple[str, str, List[float], bool]] = []

    if ready:
        basis = selected_pts[:k]
        rec_s = reconstruct(selected_pts, k)
        ys = [float(interpolate(basis, float(x))) for x in xs]
        y_vals.extend(ys)
        y_vals.append(float(rec_s))
        curves.append(("Reconstructed P(x)", "#34D399", ys, False))
    else:
        targets = independent_candidate_targets(selected_pts, count=4)
        curvatures = (-0.16, -0.05, 0.05, 0.16) if k >= 3 else (0, 0, 0, 0)
        for idx, (target, color, curv) in enumerate(
            zip(targets, CANDIDATE_COLORS, curvatures)
        ):
            extra = Fraction(str(curv)) if m + 1 < k else Fraction(0)
            ys = [
                float(candidate_polynomial_from_shares(selected_pts, target, float(x), extra))
                for x in xs
            ]
            y_vals.extend(ys)
            y_vals.append(float(target))
            curves.append((f"Candidate S={float(target):g}", color, ys, True))

    lo, hi = float(np.percentile(y_vals, 5)), float(np.percentile(y_vals, 95))
    if selected_pts:
        sel_y = [float(y) for _, y in selected_pts]
        lo = min(lo, min(sel_y))
        hi = max(hi, max(sel_y))
    span = max(8.0, hi - lo)
    y_min, y_max = lo - span * 0.22, hi + span * 0.22

    status_color = "#34D399" if ready else "#FBBF24"
    status_text = (
        f"UNLOCKED (S = {float(reconstruct(selected_pts, k)):g})"
        if ready
        else f"LOCKED ({k - m} more needed)"
    )

    out = [_svg_header(w, h, f"{k}-of-{n} Scenario with {m} selected shares")]
    # Header bar
    out.append(
        f'  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" font-size="16" font-weight="600">'
        f'{k}-of-{n} Threshold — {m} of {n} Shares Selected (deg &#8804; {k - 1})</text>'
    )
    out.append(
        f'  <text x="{w - 24}" y="34" text-anchor="end" fill="{status_color}" '
        f'font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">{html.escape(status_text)}</text>'
    )

    # Plot panel
    out.append(
        f'  <rect x="{left}" y="{top}" width="{plot_w}" height="{plot_h}" rx="8" '
        f'fill="#101827" fill-opacity="0.65" stroke="#94A3B8" stroke-opacity="0.14"/>'
    )

    # Grid lines
    for gx in range(math.ceil(x_min), math.floor(x_max) + 1):
        px = _map_x(gx, x_min, x_max, left, plot_w)
        stroke = "0.35" if gx == 0 else "0.10"
        out.append(
            f'  <line x1="{px:.1f}" y1="{top}" x2="{px:.1f}" y2="{top + plot_h}" '
            f'stroke="#94A3B8" stroke-opacity="{stroke}" stroke-width="1"/>'
        )
        out.append(
            f'  <text x="{px:.1f}" y="{top + plot_h + 18}" text-anchor="middle" '
            f'fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">{gx}</text>'
        )

    for i in range(5):
        yv = y_min + (i / 4) * (y_max - y_min)
        py = _map_y(yv, y_min, y_max, top, plot_h)
        out.append(
            f'  <line x1="{left}" y1="{py:.1f}" x2="{left + plot_w}" y2="{py:.1f}" '
            f'stroke="#94A3B8" stroke-opacity="0.10" stroke-width="1"/>'
        )
        out.append(
            f'  <text x="{left - 8}" y="{py + 4:.1f}" text-anchor="end" '
            f'fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">{yv:.1f}</text>'
        )

    # Clipped curves
    out.append('  <g clip-path="url(#plotClip)">')
    for label, color, ys, dashed in curves:
        pts_str = _polyline_points(xs, ys, x_min, x_max, y_min, y_max, left, top, plot_w, plot_h)
        dash_attr = ' stroke-dasharray="6 4"' if dashed else ""
        width_attr = "2" if dashed else "3"
        out.append(
            f'    <polyline fill="none" stroke="{color}" stroke-width="{width_attr}"{dash_attr} '
            f'stroke-opacity="0.88" points="{pts_str}"/>'
        )

    # Intercept markers at x = 0
    px0 = _map_x(0, x_min, x_max, left, plot_w)
    if ready:
        rec_val = float(reconstruct(selected_pts, k))
        py0 = _map_y(rec_val, y_min, y_max, top, plot_h)
        out.append(
            f'    <polygon points="{px0:.1f},{py0 - 8:.1f} {px0 + 8:.1f},{py0:.1f} '
            f'{px0:.1f},{py0 + 8:.1f} {px0 - 8:.1f},{py0:.1f}" fill="#FBBF24"/>'
        )
    else:
        for idx, (_, color, ys, _) in enumerate(curves):
            # Evaluate intercept directly from xs closest to 0 or interpolation
            targets = independent_candidate_targets(selected_pts, count=4)
            t_val = float(targets[idx])
            py0 = _map_y(t_val, y_min, y_max, top, plot_h)
            out.append(
                f'    <circle cx="{px0:.1f}" cy="{py0:.1f}" r="4.5" fill="none" stroke="{color}" stroke-width="2"/>'
            )

    # Selected share points
    for sx, sy in selected_pts:
        px = _map_x(sx, x_min, x_max, left, plot_w)
        py = _map_y(float(sy), y_min, y_max, top, plot_h)
        out.append(
            f'    <circle cx="{px:.1f}" cy="{py:.1f}" r="5.5" fill="#60A5FA" stroke="#080C14" stroke-width="1.5"/>'
        )
        out.append(
            f'    <text x="{px:.1f}" y="{py - 10:.1f}" text-anchor="middle" '
            f'fill="#E2E8F0" font-family="JetBrains Mono, monospace" font-size="11">K{sx}</text>'
        )
    out.append("  </g>")

    # Footer axis title & legend
    out.append(
        f'  <text x="{left + plot_w / 2:.1f}" y="{h - 14}" text-anchor="middle" '
        f'fill="#64748B" font-family="Inter, sans-serif" font-size="12">Holder Coordinate (x) — Synthetic Educational Demo</text>'
    )
    out.append("</svg>\n")
    return "\n".join(out)


def render_config_overview_svg(k: int, n: int) -> str:
    """Render a compact multi-panel overview for a (k, n) configuration."""
    if (k, n) == (5, 7):
        # 8-panel centerpiece for 5-of-7 (Cases 0..7)
        cols, rows = 4, 2
        cell_w, cell_h = 310, 210
        w, h = cols * cell_w + 40, rows * cell_h + 70
        out = [_svg_header(w, h, "5-of-7 Complete 8-Scenario Overview")]
        out.append(
            '  <text x="24" y="36" fill="#F1F5F9" font-family="Inter, sans-serif" '
            'font-size="18" font-weight="600">5-of-7 Threshold Case Study — Cases 0 Through 7</text>'
        )
        coeffs = demo(5, 7, SYNTHETIC_SECRET)
        xs = np.linspace(-0.8, 8.2, 90)
        for m in range(8):
            col_i, row_i = m % cols, m // cols
            ox = 20 + col_i * cell_w
            oy = 56 + row_i * cell_h
            pw, ph = cell_w - 20, cell_h - 46
            ready = m >= 5
            pts = [(x, evaluate(coeffs, x)) for x in range(1, m + 1)]
            out.append(
                f'  <rect x="{ox}" y="{oy}" width="{cell_w - 10}" height="{cell_h - 10}" '
                f'rx="10" fill="#101827" fill-opacity="0.7" stroke="{"#34D399" if ready else "#94A3B8"}" '
                f'stroke-opacity="{"0.45" if ready else "0.16"}"/>'
            )
            badge = "UNLOCKED" if ready else "LOCKED"
            bcolor = "#34D399" if ready else "#FBBF24"
            out.append(
                f'  <text x="{ox + 12}" y="{oy + 22}" fill="#E2E8F0" font-family="Inter, sans-serif" '
                f'font-size="12" font-weight="600">Case {m}: {m} share(s)</text>'
            )
            out.append(
                f'  <text x="{ox + cell_w - 20}" y="{oy + 22}" text-anchor="end" fill="{bcolor}" '
                f'font-family="JetBrains Mono, monospace" font-size="10">{badge}</text>'
            )
            px_l, py_t = ox + 10, oy + 32
            y_min, y_max = -8.0, 22.0
            if ready:
                ys = [float(interpolate(pts[:5], float(x))) for x in xs]
                pstr = _polyline_points(xs, ys, -0.8, 8.2, y_min, y_max, px_l, py_t, pw, ph)
                out.append(
                    f'  <polyline fill="none" stroke="#34D399" stroke-width="2" points="{pstr}"/>'
                )
            else:
                targets = independent_candidate_targets(pts, count=3)
                for idx, t in enumerate(targets):
                    ys = [float(candidate_polynomial_from_shares(pts, t, float(x))) for x in xs]
                    pstr = _polyline_points(xs, ys, -0.8, 8.2, y_min, y_max, px_l, py_t, pw, ph)
                    out.append(
                        f'  <polyline fill="none" stroke="{CANDIDATE_COLORS[idx]}" stroke-width="1.4" '
                        f'stroke-dasharray="4 3" points="{pstr}"/>'
                    )
            for sx, sy in pts:
                cx = _map_x(sx, -0.8, 8.2, px_l, pw)
                cy = _map_y(max(y_min, min(y_max, float(sy))), y_min, y_max, py_t, ph)
                out.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="3.2" fill="#60A5FA"/>')
        out.append("</svg>\n")
        return "\n".join(out)

    # For all other configurations, show side-by-side (k-1) vs (k)
    w, h = 880, 340
    out = [_svg_header(w, h, f"{k}-of-{n} Overview Comparison")]
    out.append(
        f'  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        f'font-size="16" font-weight="600">{k}-of-{n} Configuration: {k - 1} Shares (Ambiguous) vs {k} Shares (Unique)</text>'
    )
    coeffs = demo(k, n, SYNTHETIC_SECRET)
    xs = np.linspace(-1.0, max(6.0, k + 1.5), 120)
    for panel_idx, m in enumerate([k - 1, k]):
        ox = 24 + panel_idx * 424
        oy = 56
        pw, ph = 390, 240
        ready = m >= k
        pts = [(x, evaluate(coeffs, x)) for x in range(1, m + 1)]
        out.append(
            f'  <rect x="{ox}" y="{oy}" width="408" height="260" rx="12" fill="#101827" '
            f'fill-opacity="0.7" stroke="{"#34D399" if ready else "#FBBF24"}" stroke-opacity="0.35"/>'
        )
        out.append(
            f'  <text x="{ox + 16}" y="{oy + 24}" fill="#F1F5F9" font-family="Inter, sans-serif" '
            f'font-size="13" font-weight="600">{"Sufficient" if ready else "Insufficient"}: {m} of {n} shares</text>'
        )
        y_vals = [float(y) for _, y in pts] + [float(evaluate(coeffs, float(x))) for x in xs]
        lo, hi = min(y_vals), max(y_vals)
        span = max(8.0, hi - lo)
        y_min, y_max = lo - span * 0.25, hi + span * 0.25
        if ready:
            ys = [float(interpolate(pts[:k], float(x))) for x in xs]
            pstr = _polyline_points(xs, ys, -1.0, max(6.0, k + 1.5), y_min, y_max, ox + 10, oy + 36, pw, ph - 20)
            out.append(f'  <polyline fill="none" stroke="#34D399" stroke-width="2.5" points="{pstr}"/>')
        else:
            for idx, t in enumerate(independent_candidate_targets(pts, count=3)):
                ys = [float(candidate_polynomial_from_shares(pts, t, float(x))) for x in xs]
                pstr = _polyline_points(xs, ys, -1.0, max(6.0, k + 1.5), y_min, y_max, ox + 10, oy + 36, pw, ph - 20)
                out.append(
                    f'  <polyline fill="none" stroke="{CANDIDATE_COLORS[idx]}" stroke-width="1.6" '
                    f'stroke-dasharray="5 3" points="{pstr}"/>'
                )
        for sx, sy in pts:
            cx = _map_x(sx, -1.0, max(6.0, k + 1.5), ox + 10, pw)
            cy = _map_y(float(sy), y_min, y_max, oy + 36, ph - 20)
            out.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="4.5" fill="#60A5FA"/>')
    out.append("</svg>\n")
    return "\n".join(out)


def render_analytical_svgs() -> Dict[Path, str]:
    """Generate all supporting analytical SVGs in docs/graphs/."""
    files: Dict[Path, str] = {}

    # 1. Polynomial Degrees Comparison (k=2,3,4,5)
    w, h = 920, 480
    out = [_svg_header(w, h, "Polynomial Degree Comparison k=2 to k=5")]
    out.append(
        '  <text x="24" y="36" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Polynomial Degree Comparison: Linear (k=2) through Quartic (k=5)</text>'
    )
    titles = [
        (2, "k=2 · Linear (deg 1)"),
        (3, "k=3 · Quadratic Parabola (deg 2)"),
        (4, "k=4 · Cubic (deg 3)"),
        (5, "k=5 · Quartic (deg 4)"),
    ]
    xs = np.linspace(-1.0, 6.0, 140)
    for idx, (k_val, label) in enumerate(titles):
        cx = 24 + (idx % 2) * 444
        cy = 58 + (idx // 2) * 204
        pw, ph = 408, 152
        c = demo(k_val, 7, 6)
        ys = [float(evaluate(c, float(x))) for x in xs]
        lo, hi = min(ys), max(ys)
        span = max(4.0, hi - lo)
        y_min, y_max = lo - span * 0.2, hi + span * 0.2
        out.append(
            f'  <rect x="{cx}" y="{cy}" width="424" height="190" rx="12" fill="#101827" '
            f'fill-opacity="0.72" stroke="#94A3B8" stroke-opacity="0.16"/>'
        )
        out.append(
            f'  <text x="{cx + 14}" y="{cy + 24}" fill="#E2E8F0" font-family="Inter, sans-serif" '
            f'font-size="13" font-weight="600">{label}</text>'
        )
        pstr = _polyline_points(xs, ys, -1.0, 6.0, y_min, y_max, cx + 10, cy + 32, pw, ph)
        out.append(f'  <polyline fill="none" stroke="#818CF8" stroke-width="2.5" points="{pstr}"/>')
        for sx in range(1, k_val + 1):
            px = _map_x(sx, -1.0, 6.0, cx + 10, pw)
            py = _map_y(float(evaluate(c, sx)), y_min, y_max, cy + 32, ph)
            out.append(f'  <circle cx="{px:.1f}" cy="{py:.1f}" r="4.5" fill="#34D399"/>')
        px0 = _map_x(0, -1.0, 6.0, cx + 10, pw)
        py0 = _map_y(6.0, y_min, y_max, cy + 32, ph)
        out.append(
            f'  <polygon points="{px0:.1f},{py0 - 6:.1f} {px0 + 6:.1f},{py0:.1f} '
            f'{px0:.1f},{py0 + 6:.1f} {px0 - 6:.1f},{py0:.1f}" fill="#FBBF24"/>'
        )
    out.append("</svg>\n")
    files[GRAPHS_DIR / "polynomial-degrees.svg"] = "\n".join(out)

    # 2. Threshold Heatmap (18 valid configurations)
    w, h = 760, 420
    out = [_svg_header(w, h, "Valid Threshold Configuration Heatmap")]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Valid Threshold Configurations: C(n, k) Unlocking Teams</text>'
    )
    for n_val in range(2, 8):
        y_pos = 72 + (n_val - 2) * 52
        out.append(
            f'  <text x="48" y="{y_pos + 26}" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12">n={n_val}</text>'
        )
        for k_val in range(2, 6):
            x_pos = 96 + (k_val - 2) * 155
            if k_val <= n_val:
                combos = math.comb(n_val, k_val)
                alpha = min(0.45, 0.10 + combos / 85.0)
                out.append(
                    f'  <rect x="{x_pos}" y="{y_pos}" width="140" height="42" rx="8" '
                    f'fill="#818CF8" fill-opacity="{alpha:.2f}" stroke="#818CF8" stroke-opacity="0.4"/>'
                )
                out.append(
                    f'  <text x="{x_pos + 70}" y="{y_pos + 20}" text-anchor="middle" fill="#F1F5F9" '
                    f'font-family="Inter, sans-serif" font-size="12" font-weight="600">{k_val}-of-{n_val}</text>'
                )
                out.append(
                    f'  <text x="{x_pos + 70}" y="{y_pos + 35}" text-anchor="middle" fill="#CBD5E1" '
                    f'font-family="JetBrains Mono, monospace" font-size="10">C={combos} · T={n_val - k_val}</text>'
                )
            else:
                out.append(
                    f'  <rect x="{x_pos}" y="{y_pos}" width="140" height="42" rx="8" '
                    f'fill="#101827" fill-opacity="0.4" stroke="#94A3B8" stroke-opacity="0.1"/>'
                )
                out.append(
                    f'  <text x="{x_pos + 70}" y="{y_pos + 25}" text-anchor="middle" fill="#475569" '
                    f'font-family="JetBrains Mono, monospace" font-size="11">k &gt; n</text>'
                )
    out.append("</svg>\n")
    files[GRAPHS_DIR / "threshold-heatmap.svg"] = "\n".join(out)

    # 3. Fault Tolerance Comparison
    w, h = 760, 360
    out = [_svg_header(w, h, "Fault Tolerance T = n - k")]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Fault Tolerance (T = n - k) Across Representative Configurations</text>'
    )
    samples = [(2, 2), (2, 3), (3, 5), (4, 6), (5, 7), (3, 7), (2, 7)]
    for idx, (kv, nv) in enumerate(samples):
        y = 70 + idx * 38
        tol = nv - kv
        bar_w = (tol / 6.0) * 440
        out.append(
            f'  <text x="36" y="{y + 18}" fill="#E2E8F0" font-family="JetBrains Mono, monospace" font-size="12">{kv}-of-{nv}</text>'
        )
        out.append(
            f'  <rect x="130" y="{y + 4}" width="440" height="20" rx="6" fill="#101827" stroke="#94A3B8" stroke-opacity="0.15"/>'
        )
        if bar_w > 0:
            out.append(
                f'  <rect x="130" y="{y + 4}" width="{bar_w:.1f}" height="20" rx="6" fill="#34D399" fill-opacity="0.75"/>'
            )
        out.append(
            f'  <text x="585" y="{y + 18}" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">'
            f'T = {tol} offline tolerated</text>'
        )
    out.append("</svg>\n")
    files[GRAPHS_DIR / "fault-tolerance.svg"] = "\n".join(out)

    # 4. Finite-Field Share Visualization (GF(17), 5-of-7)
    w, h = 760, 420
    p = 17
    ff_c = [7, 3, 5, 2, 11]  # degree 4 mod 17, S = 7
    out = [_svg_header(w, h, "Discrete Finite Field GF(17) 5-of-7")]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Discrete Finite Field GF(17): No Continuous Curves (S = 7)</text>'
    )
    left, top, pw, ph = 64.0, 64.0, 664.0, 300.0
    out.append(
        f'  <rect x="{left}" y="{top}" width="{pw}" height="{ph}" rx="8" fill="#101827" '
        f'fill-opacity="0.65" stroke="#94A3B8" stroke-opacity="0.14"/>'
    )
    for x in range(1, 8):
        y_val = int(evaluate(ff_c, x, p))
        px = _map_x(x, -0.5, 8.0, left, pw)
        py = _map_y(y_val, -1.0, 17.5, top, ph)
        out.append(f'  <circle cx="{px:.1f}" cy="{py:.1f}" r="6" fill="#60A5FA"/>')
        out.append(
            f'  <text x="{px:.1f}" y="{py - 10:.1f}" text-anchor="middle" fill="#E2E8F0" '
            f'font-family="JetBrains Mono, monospace" font-size="11">({x},{y_val})</text>'
        )
    px0 = _map_x(0, -0.5, 8.0, left, pw)
    py0 = _map_y(7, -1.0, 17.5, top, ph)
    out.append(
        f'  <polygon points="{px0:.1f},{py0 - 8:.1f} {px0 + 8:.1f},{py0:.1f} '
        f'{px0:.1f},{py0 + 8:.1f} {px0 - 8:.1f},{py0:.1f}" fill="#FBBF24"/>'
    )
    out.append(
        f'  <text x="{px0 + 14:.1f}" y="{py0 + 4:.1f}" fill="#FBBF24" '
        f'font-family="JetBrains Mono, monospace" font-size="12">S = 7 mod 17</text>'
    )
    out.append("</svg>\n")
    files[GRAPHS_DIR / "finite-field.svg"] = "\n".join(out)

    # 5. Threshold Progression, Combination Distribution, Possible Secrets, 4-vs-5
    files[GRAPHS_DIR / "threshold-progression.svg"] = render_scenario_svg(5, 7, 5)
    files[GRAPHS_DIR / "4-vs-5-comparison.svg"] = render_config_overview_svg(5, 7)

    # Combination distribution for n=7 (m=0..7)
    w, h = 760, 340
    out = [_svg_header(w, h, "Holder Combination Distribution for n=7")]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Subset Count C(7, m) for m = 0 to 7 Participating Holders</text>'
    )
    for m_val in range(8):
        c_val = math.comb(7, m_val)
        bx = 64 + m_val * 84
        bh = (c_val / 35.0) * 190
        by = 280 - bh
        color = "#34D399" if m_val >= 5 else "#818CF8"
        out.append(
            f'  <rect x="{bx}" y="{by:.1f}" width="54" height="{bh:.1f}" rx="6" fill="{color}" fill-opacity="0.8"/>'
        )
        out.append(
            f'  <text x="{bx + 27}" y="{by - 8:.1f}" text-anchor="middle" fill="#E2E8F0" '
            f'font-family="JetBrains Mono, monospace" font-size="12">{c_val}</text>'
        )
        out.append(
            f'  <text x="{bx + 27}" y="302" text-anchor="middle" fill="#94A3B8" '
            f'font-family="JetBrains Mono, monospace" font-size="11">m={m_val}</text>'
        )
    out.append("</svg>\n")
    files[GRAPHS_DIR / "combination-distribution.svg"] = "\n".join(out)

    # Possible secrets before vs after reconstruction (GF(17))
    w, h = 760, 320
    out = [_svg_header(w, h, "Possible Secrets Before vs After Reconstruction")]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Possible Secret Values in GF(17): Before (m &lt; 5) vs After (m &#8805; 5)</text>'
    )
    out.append(
        '  <text x="36" y="100" fill="#FBBF24" font-family="Inter, sans-serif" font-size="13" font-weight="600">m = 4 shares (17 possible secrets):</text>'
    )
    for v in range(17):
        cx = 36 + v * 41
        out.append(f'  <circle cx="{cx + 12}" cy="135" r="10" fill="#A78BFA" fill-opacity="0.35" stroke="#A78BFA"/>')
        out.append(
            f'  <text x="{cx + 12}" y="139" text-anchor="middle" fill="#F1F5F9" font-family="JetBrains Mono, monospace" font-size="10">{v}</text>'
        )
    out.append(
        '  <text x="36" y="205" fill="#34D399" font-family="Inter, sans-serif" font-size="13" font-weight="600">m = 5 shares (1 unique secret S = 7):</text>'
    )
    for v in range(17):
        cx = 36 + v * 41
        is_s = v == 7
        out.append(
            f'  <circle cx="{cx + 12}" cy="240" r="10" fill="{"#34D399" if is_s else "#101827"}" '
            f'fill-opacity="{"0.9" if is_s else "0.5"}" stroke="{"#34D399" if is_s else "#334155"}"/>'
        )
        out.append(
            f'  <text x="{cx + 12}" y="244" text-anchor="middle" fill="{"#080C14" if is_s else "#475569"}" '
            f'font-family="JetBrains Mono, monospace" font-size="10">{v}</text>'
        )
    out.append("</svg>\n")
    files[GRAPHS_DIR / "possible-secrets-before-after.svg"] = "\n".join(out)

    return files


def main() -> None:
    DOCS_ASSETS.mkdir(parents=True, exist_ok=True)
    GRAPHS_DIR.mkdir(parents=True, exist_ok=True)
    CONFIGS_DIR.mkdir(parents=True, exist_ok=True)

    (DOCS_ASSETS / "vault7-banner.svg").write_text(render_banner_svg(), encoding="utf-8")

    scenario_count = 0
    for k, n in CONFIGURATIONS:
        cfg_dir = CONFIGS_DIR / f"{k}-of-{n}"
        cfg_dir.mkdir(parents=True, exist_ok=True)
        (cfg_dir / "overview.svg").write_text(
            render_config_overview_svg(k, n), encoding="utf-8"
        )
        for m in range(0, n + 1):
            (cfg_dir / f"case-{m}.svg").write_text(
                render_scenario_svg(k, n, m), encoding="utf-8"
            )
            scenario_count += 1

    analytical = render_analytical_svgs()
    for path, content in analytical.items():
        path.write_text(content, encoding="utf-8")

    print(
        f"Generated banner + {len(CONFIGURATIONS)} config overviews + "
        f"{scenario_count} scenario SVGs + {len(analytical)} analytical SVGs."
    )


if __name__ == "__main__":
    main()
