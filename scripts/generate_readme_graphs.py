"""Reproducible SVG graph generator for Vault7 README and documentation.

Generates:
  - docs/assets/vault7-banner.svg
  - 110 independent 1200x720 scenario SVGs (one scenario = one SVG = one plot)
    across all 18 (k, n) configurations where 2 <= n <= 7 and 2 <= k <= min(n, 5)
  - Supporting analytical SVGs (polynomial-degrees.svg, threshold-heatmap.svg,
    fault-tolerance.svg, finite-field.svg, combination-distribution.svg,
    possible-secrets-before-after.svg)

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
    locked_domain,
    reconstruct,
)

DOCS_ASSETS = ROOT / "docs" / "assets"
GRAPHS_DIR = ROOT / "docs" / "graphs"
CONFIGS_DIR = GRAPHS_DIR / "configurations"

SYNTHETIC_SECRET = 7
CANDIDATE_COLORS = ["#818CF8", "#38BDF8", "#A78BFA", "#F472B6"]

CONFIGURATIONS: List[Tuple[int, int]] = [
    (k, n) for n in range(2, 8) for k in range(2, min(n, 5) + 1)
]


def _svg_header(width: int, height: int, title: str, plot_rect: Tuple[float, float, float, float]) -> str:
    left, top, plot_w, plot_h = plot_rect
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="100%" role="img" aria-label="{html.escape(title)}">\n'
        f'  <defs>\n'
        f'    <radialGradient id="v7Glow" cx="16%" cy="8%" r="85%">\n'
        f'      <stop offset="0%" stop-color="#818CF8" stop-opacity="0.14"/>\n'
        f'      <stop offset="55%" stop-color="#38BDF8" stop-opacity="0.05"/>\n'
        f'      <stop offset="100%" stop-color="#080C14" stop-opacity="0"/>\n'
        f'    </radialGradient>\n'
        f'    <clipPath id="plotClip">\n'
        f'      <rect x="{left}" y="{top}" width="{plot_w}" height="{plot_h}" rx="10"/>\n'
        f'    </clipPath>\n'
        f'  </defs>\n'
        f'  <rect width="{width}" height="{height}" rx="18" fill="#080C14"/>\n'
        f'  <rect width="{width}" height="{height}" rx="18" fill="url(#v7Glow)"/>\n'
        f'  <rect x="1" y="1" width="{width - 2}" height="{height - 2}" rx="17" '
        f'fill="none" stroke="#94A3B8" stroke-opacity="0.18"/>\n'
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
    # Keep raw mathematical coordinates mapped cleanly; SVG clipPath handles bounds
    pts = []
    for x, y in zip(xs, ys):
        px = _map_x(x, x_min, x_max, left, plot_w)
        py = _map_y(y, y_min, y_max, top, plot_h)
        pts.append(f"{px:.1f},{py:.1f}")
    return " ".join(pts)


def render_banner_svg() -> str:
    w, h = 1200, 260
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" role="img" aria-label="Vault7 Dynamic Threshold Cryptography Banner">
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

  <path d="M 760 195 Q 880 55 980 140 T 1150 65" fill="none" stroke="#818CF8" stroke-opacity="0.35" stroke-width="2.5"/>
  <path d="M 760 150 Q 880 95 980 140 T 1150 110" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1.8" stroke-dasharray="6 5"/>
  <circle cx="880" cy="110" r="5" fill="#60A5FA"/>
  <circle cx="980" cy="140" r="5" fill="#60A5FA"/>
  <circle cx="1065" cy="112" r="5" fill="#60A5FA"/>
  <polygon points="760,187 767,195 760,203 753,195" fill="#FBBF24"/>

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


def _unlocked_axis_bounds(
    coeffs: Sequence[Fraction],
    selected_pts: Sequence[Tuple[int, Fraction]],
    rec_s: Fraction,
    k: int,
    n: int,
) -> Tuple[float, float, float, float]:
    """Compute bounds for unlocked scenarios using reconstructed polynomial & shares."""
    selected_ids = [x for x, _ in selected_pts]
    x_min, x_max = adaptive_domain(selected_ids, k, n, coeffs)
    xs = np.linspace(x_min, x_max, 180)
    basis = selected_pts[:k]
    y_samples = [float(interpolate(basis, float(x))) for x in xs]
    y_samples.extend(float(y) for _, y in selected_pts)
    y_samples.append(float(rec_s))
    lo, hi = min(y_samples), max(y_samples)
    span = max(10.0, hi - lo)
    return x_min, x_max, lo - span * 0.18, hi + span * 0.18


def generate_scenario_svg(
    n: int,
    k: int,
    selected_count: int,
    output_path: str | Path,
) -> Path:
    """Generate a single independent 1200x720 SVG for (k, n) with m = selected_count shares."""
    m = selected_count
    w, h = 1200, 720
    left, top = 92.0, 124.0
    plot_w, plot_h = 1068.0, 492.0

    coeffs = demo(k, n, SYNTHETIC_SECRET)
    selected_ids = list(range(1, m + 1))
    selected_pts = [(x, evaluate(coeffs, x)) for x in selected_ids]

    ready = m >= k
    curves: List[Tuple[str, str, List[float], bool]] = []
    candidate_targets: List[Fraction] = []

    if ready:
        basis = selected_pts[:k]
        rec_s = reconstruct(selected_pts, k)
        x_min, x_max, y_min, y_max = _unlocked_axis_bounds(
            coeffs, selected_pts, rec_s, k, n
        )
        xs = np.linspace(x_min, x_max, 260)
        ys = [float(interpolate(basis, float(x))) for x in xs]
        curves.append((f"Reconstructed polynomial (S = {float(rec_s):g})", "#34D399", ys, False))
    else:
        # Locked: compute domain & Y bounds ONLY from public (k, n), selected shares, and candidates
        x_min, x_max = locked_domain(selected_ids, k, n)
        xs = np.linspace(x_min, x_max, 260)
        candidate_targets = independent_candidate_targets(selected_pts, count=4)
        y_pool: List[float] = [float(y) for _, y in selected_pts] + [
            float(t) for t in candidate_targets
        ]
        for idx, (target, color) in enumerate(zip(candidate_targets, CANDIDATE_COLORS)):
            ys = [
                float(
                    candidate_polynomial_from_shares(
                        selected_pts, target, float(x), k=k, variant_index=idx
                    )
                )
                for x in xs
            ]
            y_pool.extend(ys)
            curves.append((f"Candidate S = {float(target):g}", color, ys, True))

        lo, hi = float(np.percentile(y_pool, 6)), float(np.percentile(y_pool, 94))
        must_include = [float(y) for _, y in selected_pts] + [float(t) for t in candidate_targets]
        if must_include:
            lo = min(lo, min(must_include))
            hi = max(hi, max(must_include))
        span = max(12.0, hi - lo)
        y_min, y_max = lo - span * 0.20, hi + span * 0.20

    status_color = "#34D399" if ready else "#FBBF24"
    status_bg = "rgba(52, 211, 153, 0.12)" if ready else "rgba(251, 191, 36, 0.12)"
    status_label = (
        f"UNLOCKED · S = {float(reconstruct(selected_pts, k)):g}"
        if ready
        else f"LOCKED · {k - m} MORE NEEDED"
    )
    poly_name = {2: "Linear", 3: "Quadratic", 4: "Cubic", 5: "Quartic"}.get(k, f"Degree {k - 1}")
    explanation = (
        f"Threshold satisfied ({m} &#8805; {k}): Lagrange interpolation uniquely determines the {poly_name.lower()} curve and recovers S = {float(reconstruct(selected_pts, k)):g} at x = 0."
        if ready
        else f"Insufficient shares ({m} &lt; {k}): multiple degree &#8804; {k - 1} curves pass through the {m} selected share(s) with different intercepts at x = 0."
    )

    out = [_svg_header(w, h, f"{k}-of-{n} Threshold Case {m}", (left, top, plot_w, plot_h))]

    # Header Title & Metadata
    out.append(
        f'  <text x="40" y="44" fill="#F1F5F9" font-family="Inter, Segoe UI, sans-serif" '
        f'font-size="22" font-weight="700">{k}-of-{n} Threshold — Case {m}: {m} of {n} Shares Selected</text>'
    )
    out.append(
        f'  <text x="40" y="70" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="13">'
        f'Required k = {k}   |   Max Degree = {k - 1} ({poly_name})   |   Selected m = {m}   |   Fault Tolerance T = {n - k}</text>'
    )

    # Status Pill (Top Right)
    out.append(
        f'  <rect x="{w - 280}" y="22" width="240" height="36" rx="10" '
        f'fill="{status_bg}" stroke="{status_color}" stroke-opacity="0.45"/>'
    )
    out.append(
        f'  <text x="{w - 160}" y="45" text-anchor="middle" fill="{status_color}" '
        f'font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">{html.escape(status_label)}</text>'
    )

    # Legend Row above plot (no overlap with plot data)
    lx = 40.0
    for label, color, _, dashed in curves:
        dash = ' stroke-dasharray="6 4"' if dashed else ""
        out.append(
            f'  <line x1="{lx:.0f}" y1="100" x2="{lx + 24:.0f}" y2="100" '
            f'stroke="{color}" stroke-width="2.5"{dash}/>'
        )
        out.append(
            f'  <text x="{lx + 32:.0f}" y="104" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="12">{html.escape(label)}</text>'
        )
        lx += 205.0
    out.append(
        f'  <circle cx="{lx + 8:.0f}" cy="100" r="5" fill="#60A5FA"/>'
    )
    out.append(
        f'  <text x="{lx + 20:.0f}" y="104" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="12">Selected Shares</text>'
    )

    # Plot Area
    out.append(
        f'  <rect x="{left}" y="{top}" width="{plot_w}" height="{plot_h}" rx="10" '
        f'fill="#101827" fill-opacity="0.68" stroke="#94A3B8" stroke-opacity="0.16"/>'
    )

    # Vertical grid & X ticks
    for gx in range(math.ceil(x_min), math.floor(x_max) + 1):
        px = _map_x(gx, x_min, x_max, left, plot_w)
        stroke = "0.38" if gx == 0 else "0.10"
        out.append(
            f'  <line x1="{px:.1f}" y1="{top}" x2="{px:.1f}" y2="{top + plot_h}" '
            f'stroke="#94A3B8" stroke-opacity="{stroke}" stroke-width="1"/>'
        )
        out.append(
            f'  <text x="{px:.1f}" y="{top + plot_h + 22}" text-anchor="middle" '
            f'fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12">{gx}</text>'
        )

    # Horizontal grid & Y ticks
    for i in range(6):
        yv = y_min + (i / 5) * (y_max - y_min)
        py = _map_y(yv, y_min, y_max, top, plot_h)
        out.append(
            f'  <line x1="{left}" y1="{py:.1f}" x2="{left + plot_w}" y2="{py:.1f}" '
            f'stroke="#94A3B8" stroke-opacity="0.10" stroke-width="1"/>'
        )
        out.append(
            f'  <text x="{left - 12}" y="{py + 4:.1f}" text-anchor="end" '
            f'fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12">{yv:.1f}</text>'
        )

    # Axis Labels
    out.append(
        f'  <text x="{left + plot_w / 2:.1f}" y="{top + plot_h + 48}" text-anchor="middle" '
        f'fill="#CBD5E1" font-family="Inter, sans-serif" font-size="13" font-weight="500">Key Holder Coordinate (x)</text>'
    )
    out.append(
        f'  <text x="26" y="{top + plot_h / 2:.1f}" text-anchor="middle" '
        f'transform="rotate(-90 26 {top + plot_h / 2:.1f})" '
        f'fill="#CBD5E1" font-family="Inter, sans-serif" font-size="13" font-weight="500">Polynomial Evaluation f(x)</text>'
    )

    # Clipped Curves & Points
    out.append('  <g clip-path="url(#plotClip)">')
    for _, color, ys, dashed in curves:
        pts_str = _polyline_points(xs, ys, x_min, x_max, y_min, y_max, left, top, plot_w, plot_h)
        dash_attr = ' stroke-dasharray="7 5"' if dashed else ""
        width_attr = "2.2" if dashed else "3.5"
        out.append(
            f'    <polyline fill="none" stroke="{color}" stroke-width="{width_attr}"{dash_attr} '
            f'stroke-opacity="0.9" points="{pts_str}"/>'
        )

    px0 = _map_x(0, x_min, x_max, left, plot_w)
    if ready:
        rec_val = float(reconstruct(selected_pts, k))
        py0 = _map_y(rec_val, y_min, y_max, top, plot_h)
        out.append(
            f'    <polygon points="{px0:.1f},{py0 - 10:.1f} {px0 + 10:.1f},{py0:.1f} '
            f'{px0:.1f},{py0 + 10:.1f} {px0 - 10:.1f},{py0:.1f}" fill="#FBBF24" stroke="#080C14" stroke-width="1.5"/>'
        )
        out.append(
            f'    <text x="{px0 + 16:.1f}" y="{py0 + 5:.1f}" fill="#FBBF24" '
            f'font-family="JetBrains Mono, monospace" font-size="13" font-weight="600">S = {rec_val:g}</text>'
        )
    else:
        for idx, t_val in enumerate(candidate_targets):
            py0 = _map_y(float(t_val), y_min, y_max, top, plot_h)
            color = CANDIDATE_COLORS[idx % len(CANDIDATE_COLORS)]
            out.append(
                f'    <circle cx="{px0:.1f}" cy="{py0:.1f}" r="5.5" fill="#080C14" stroke="{color}" stroke-width="2.2"/>'
            )

    for sx, sy in selected_pts:
        px = _map_x(sx, x_min, x_max, left, plot_w)
        py = _map_y(float(sy), y_min, y_max, top, plot_h)
        out.append(
            f'    <circle cx="{px:.1f}" cy="{py:.1f}" r="6.5" fill="#60A5FA" stroke="#080C14" stroke-width="1.8"/>'
        )
        out.append(
            f'    <text x="{px:.1f}" y="{py - 12:.1f}" text-anchor="middle" '
            f'fill="#F1F5F9" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">K{sx}</text>'
        )
    out.append("  </g>")

    # Footer Explanation
    out.append(
        f'  <text x="40" y="{h - 22}" fill="#94A3B8" font-family="Inter, sans-serif" font-size="13">{explanation}</text>'
    )
    out.append("</svg>\n")

    out_file = Path(output_path)
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text("\n".join(out), encoding="utf-8")
    return out_file


def render_analytical_svgs() -> Dict[Path, str]:
    """Generate supporting analytical SVGs (no combined scenario panels)."""
    files: Dict[Path, str] = {}

    # 1. Polynomial Degrees Comparison (k=2,3,4,5) on single unified coordinate frame
    w, h = 1200, 720
    left, top, pw, ph = 92.0, 120.0, 1068.0, 500.0
    out = [_svg_header(w, h, "Polynomial Degree Comparison k=2 to k=5", (left, top, pw, ph))]
    out.append(
        '  <text x="40" y="44" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="22" font-weight="700">Polynomial Degree Comparison (Linear k=2 through Quartic k=5)</text>'
    )
    out.append(
        '  <text x="40" y="70" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="13">'
        'All curves share f(0) = S = 6; higher thresholds k require degree k - 1 curves</text>'
    )
    out.append(
        f'  <rect x="{left}" y="{top}" width="{pw}" height="{ph}" rx="10" fill="#101827" '
        f'fill-opacity="0.68" stroke="#94A3B8" stroke-opacity="0.16"/>'
    )
    xs = np.linspace(-0.8, 6.2, 220)
    x_min, x_max, y_min, y_max = -0.8, 6.2, -4.0, 16.0
    for gx in range(0, 7):
        px = _map_x(gx, x_min, x_max, left, pw)
        out.append(f'  <line x1="{px:.1f}" y1="{top}" x2="{px:.1f}" y2="{top + ph}" stroke="#94A3B8" stroke-opacity="{"0.35" if gx == 0 else "0.10"}"/>')
        out.append(f'  <text x="{px:.1f}" y="{top + ph + 20}" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12">{gx}</text>')
    for gy in [-4, 0, 4, 8, 12, 16]:
        py = _map_y(gy, y_min, y_max, top, ph)
        out.append(f'  <line x1="{left}" y1="{py:.1f}" x2="{left + pw}" y2="{py:.1f}" stroke="#94A3B8" stroke-opacity="0.10"/>')
        out.append(f'  <text x="{left - 10}" y="{py + 4:.1f}" text-anchor="end" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12">{gy}</text>')
    out.append(f'  <text x="{left + pw / 2:.1f}" y="{top + ph + 46}" text-anchor="middle" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="13">Coordinate (x)</text>')
    out.append(f'  <text x="26" y="{top + ph / 2:.1f}" text-anchor="middle" transform="rotate(-90 26 {top + ph / 2:.1f})" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="13">f(x)</text>')
    deg_styles = [
        (2, "k=2 Linear (deg 1)", "#38BDF8"),
        (3, "k=3 Quadratic (deg 2)", "#818CF8"),
        (4, "k=4 Cubic (deg 3)", "#F472B6"),
        (5, "k=5 Quartic (deg 4)", "#34D399"),
    ]
    lx = 40.0
    out.append('  <g clip-path="url(#plotClip)">')
    for k_val, label, color in deg_styles:
        c = demo(k_val, 7, 6)
        ys = [float(evaluate(c, float(x))) for x in xs]
        pstr = _polyline_points(xs, ys, x_min, x_max, y_min, y_max, left, top, pw, ph)
        out.append(f'    <polyline fill="none" stroke="{color}" stroke-width="2.8" points="{pstr}"/>')
    px0 = _map_x(0, x_min, x_max, left, pw)
    py0 = _map_y(6.0, y_min, y_max, top, ph)
    out.append(
        f'    <polygon points="{px0:.1f},{py0 - 9:.1f} {px0 + 9:.1f},{py0:.1f} '
        f'{px0:.1f},{py0 + 9:.1f} {px0 - 9:.1f},{py0:.1f}" fill="#FBBF24"/>'
    )
    out.append('  </g>')
    for _, label, color in deg_styles:
        out.append(f'  <line x1="{lx:.0f}" y1="98" x2="{lx + 24:.0f}" y2="98" stroke="{color}" stroke-width="3"/>')
        out.append(f'  <text x="{lx + 32:.0f}" y="102" fill="#CBD5E1" font-family="Inter, sans-serif" font-size="12">{label}</text>')
        lx += 240.0
    out.append("</svg>\n")
    files[GRAPHS_DIR / "polynomial-degrees.svg"] = "\n".join(out)

    # 2. Threshold Heatmap (18 valid configurations)
    w, h = 760, 420
    out = [_svg_header(w, h, "Valid Threshold Configuration Heatmap", (40, 60, 680, 320))]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Valid Threshold Configurations: C(n, k) Unlocking Teams</text>'
    )
    for n_val in range(2, 8):
        y_pos = 72 + (n_val - 2) * 52
        out.append(f'  <text x="48" y="{y_pos + 26}" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="12">n={n_val}</text>')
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
    out = [_svg_header(w, h, "Fault Tolerance T = n - k", (40, 60, 680, 260))]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Fault Tolerance (T = n - k) Across Configurations</text>'
    )
    samples = [(2, 2), (2, 3), (3, 5), (4, 6), (5, 7), (3, 7), (2, 7)]
    for idx, (kv, nv) in enumerate(samples):
        y = 70 + idx * 38
        tol = nv - kv
        bar_w = (tol / 6.0) * 440
        out.append(f'  <text x="36" y="{y + 18}" fill="#E2E8F0" font-family="JetBrains Mono, monospace" font-size="12">{kv}-of-{nv}</text>')
        out.append(f'  <rect x="130" y="{y + 4}" width="440" height="20" rx="6" fill="#101827" stroke="#94A3B8" stroke-opacity="0.15"/>')
        if bar_w > 0:
            out.append(f'  <rect x="130" y="{y + 4}" width="{bar_w:.1f}" height="20" rx="6" fill="#34D399" fill-opacity="0.75"/>')
        out.append(f'  <text x="585" y="{y + 18}" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">T = {tol} offline tolerated</text>')
    out.append("</svg>\n")
    files[GRAPHS_DIR / "fault-tolerance.svg"] = "\n".join(out)

    # 4. Finite-Field Share Visualization (GF(17), 5-of-7)
    w, h = 760, 420
    p = 17
    ff_c = [7, 3, 5, 2, 11]
    left, top, pw, ph = 64.0, 64.0, 664.0, 300.0
    out = [_svg_header(w, h, "Discrete Finite Field GF(17) 5-of-7", (left, top, pw, ph))]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Discrete Finite Field GF(17): No Continuous Curves (S = 7)</text>'
    )
    out.append(
        f'  <rect x="{left}" y="{top}" width="{pw}" height="{ph}" rx="8" fill="#101827" '
        f'fill-opacity="0.65" stroke="#94A3B8" stroke-opacity="0.14"/>'
    )
    for gx in range(0, 8):
        px = _map_x(gx, -0.5, 8.0, left, pw)
        out.append(f'  <line x1="{px:.1f}" y1="{top}" x2="{px:.1f}" y2="{top + ph}" stroke="#94A3B8" stroke-opacity="{"0.35" if gx == 0 else "0.10"}"/>')
        out.append(f'  <text x="{px:.1f}" y="{top + ph + 18}" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">{gx}</text>')
    for gy in [0, 4, 8, 12, 16]:
        py = _map_y(gy, -1.0, 17.5, top, ph)
        out.append(f'  <line x1="{left}" y1="{py:.1f}" x2="{left + pw}" y2="{py:.1f}" stroke="#94A3B8" stroke-opacity="0.10"/>')
        out.append(f'  <text x="{left - 8}" y="{py + 4:.1f}" text-anchor="end" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">{gy}</text>')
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

    # 5. Combination distribution for n=7
    w, h = 760, 340
    out = [_svg_header(w, h, "Holder Combination Distribution for n=7", (40, 60, 680, 240))]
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
        out.append(f'  <rect x="{bx}" y="{by:.1f}" width="54" height="{bh:.1f}" rx="6" fill="{color}" fill-opacity="0.8"/>')
        out.append(f'  <text x="{bx + 27}" y="{by - 8:.1f}" text-anchor="middle" fill="#E2E8F0" font-family="JetBrains Mono, monospace" font-size="12">{c_val}</text>')
        out.append(f'  <text x="{bx + 27}" y="302" text-anchor="middle" fill="#94A3B8" font-family="JetBrains Mono, monospace" font-size="11">m={m_val}</text>')
    out.append("</svg>\n")
    files[GRAPHS_DIR / "combination-distribution.svg"] = "\n".join(out)

    # 6. Possible secrets before vs after reconstruction (GF(17))
    w, h = 760, 320
    out = [_svg_header(w, h, "Possible Secrets Before vs After Reconstruction", (40, 60, 680, 220))]
    out.append(
        '  <text x="24" y="34" fill="#F1F5F9" font-family="Inter, sans-serif" '
        'font-size="17" font-weight="600">Possible Secret Values in GF(17): Before (m &lt; 5) vs After (m &#8805; 5)</text>'
    )
    out.append('  <text x="36" y="100" fill="#FBBF24" font-family="Inter, sans-serif" font-size="13" font-weight="600">m = 4 shares (17 possible secrets):</text>')
    for v in range(17):
        cx = 36 + v * 41
        out.append(f'  <circle cx="{cx + 12}" cy="135" r="10" fill="#A78BFA" fill-opacity="0.35" stroke="#A78BFA"/>')
        out.append(f'  <text x="{cx + 12}" y="139" text-anchor="middle" fill="#F1F5F9" font-family="JetBrains Mono, monospace" font-size="10">{v}</text>')
    out.append('  <text x="36" y="205" fill="#34D399" font-family="Inter, sans-serif" font-size="13" font-weight="600">m = 5 shares (1 unique secret S = 7):</text>')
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
        for m in range(0, n + 1):
            generate_scenario_svg(
                n=n,
                k=k,
                selected_count=m,
                output_path=cfg_dir / f"case-{m}.svg",
            )
            scenario_count += 1

    analytical = render_analytical_svgs()
    for path, content in analytical.items():
        path.write_text(content, encoding="utf-8")

    print(
        f"Generated banner + {scenario_count} independent scenario SVGs + "
        f"{len(analytical)} supporting analytical SVGs."
    )


if __name__ == "__main__":
    main()
