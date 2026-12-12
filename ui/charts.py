"""Shared Plotly theme and mathematical chart builders (Graphs A, B, C, D)."""

from typing import List, Optional, Sequence, Tuple
import numpy as np
import plotly.graph_objects as go

from vault7_math import (
    Number,
    adaptive_domain,
    candidate_polynomial_from_shares,
    demo,
    evaluate,
    independent_candidate_targets,
    interpolate,
    reconstruct,
)

CANDIDATE_COLORS = ["#A78BFA", "#38BDF8", "#F472B6", "#FBBF24"]

PLOTLY_CONFIG = {
    "displaylogo": False,
    "responsive": True,
    "modeBarButtonsToRemove": [
        "select2d",
        "lasso2d",
        "autoScale2d",
        "toggleSpikelines",
        "hoverClosestCartesian",
        "hoverCompareCartesian",
    ],
}


def apply_vault7_plotly_theme(fig: go.Figure, height: int = 500) -> go.Figure:
    """Apply consistent transparent glassmorphic Plotly styling with non-overlapping legend."""
    fig.update_layout(
        template="plotly_dark",
        height=height,
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(16, 24, 39, 0.35)",
        font=dict(family="Inter, sans-serif", color="#E2E8F0", size=12),
        margin=dict(l=48, r=20, t=54, b=48),
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=1.02,
            xanchor="left",
            x=0.0,
            bgcolor="rgba(0,0,0,0)",
            font=dict(size=11),
        ),
        hovermode="closest",
        xaxis=dict(
            gridcolor="rgba(148, 163, 184, 0.12)",
            zerolinecolor="rgba(148, 163, 184, 0.32)",
            zerolinewidth=1.2,
        ),
        yaxis=dict(
            gridcolor="rgba(148, 163, 184, 0.12)",
            zerolinecolor="rgba(148, 163, 184, 0.32)",
            zerolinewidth=1.2,
        ),
    )
    return fig


def build_polynomial_reconstruction_chart(
    coeffs: Sequence[Number],
    selected_points: Sequence[Tuple[int, Number]],
    k: int,
    n: int,
) -> Tuple[go.Figure, Optional[Number]]:
    """Graph A: Continuous polynomial reconstruction or leakage-free ambiguity curves."""
    fig = go.Figure()
    selected_ids = [int(x) for x, _ in selected_points]
    x_min, x_max = adaptive_domain(selected_ids, k, n, coeffs)
    xs = np.linspace(x_min, x_max, 260)

    ready = len(selected_points) >= k
    recovered_secret: Optional[Number] = None
    y_samples: List[float] = [float(y) for _, y in selected_points]

    if ready:
        recovered_secret = reconstruct(selected_points, k)
        basis = selected_points[:k]
        ys = [float(interpolate(basis, float(x))) for x in xs]
        y_samples.extend(ys)
        y_samples.append(float(recovered_secret))

        fig.add_trace(
            go.Scatter(
                x=xs,
                y=ys,
                mode="lines",
                name="Reconstructed polynomial",
                line=dict(color="#34D399", width=3.2),
                hovertemplate="x: %{x:.2f}<br>f(x): %{y:.2f}<extra>Reconstructed</extra>",
            )
        )
        fig.add_trace(
            go.Scatter(
                x=[0],
                y=[float(recovered_secret)],
                mode="markers+text",
                name=f"Recovered secret (S = {float(recovered_secret):.2f})",
                text=[f"S = {float(recovered_secret):g}"],
                textposition="middle right",
                textfont=dict(color="#FBBF24", size=12),
                marker=dict(size=14, color="#FBBF24", symbol="diamond"),
                hovertemplate="Recovered S = %{y:.2f}<extra>x = 0</extra>",
            )
        )
    else:
        # Leakage-free candidate generation: uses ONLY selected_points and independent targets
        targets = independent_candidate_targets(selected_points, count=4)
        curvatures = (-0.18, -0.06, 0.06, 0.18) if k >= 3 else (0, 0, 0, 0)

        for idx, (target, color, curv) in enumerate(
            zip(targets, CANDIDATE_COLORS, curvatures)
        ):
            from fractions import Fraction

            ys = [
                float(
                    candidate_polynomial_from_shares(
                        selected_points,
                        target,
                        float(x),
                        Fraction(str(curv)) if len(selected_points) + 1 < k else Fraction(0),
                    )
                )
                for x in xs
            ]
            y_samples.extend(ys)
            y_samples.append(float(target))

            fig.add_trace(
                go.Scatter(
                    x=xs,
                    y=ys,
                    mode="lines",
                    name=f"Candidate {idx + 1} (S = {float(target):g})",
                    line=dict(color=color, width=2, dash="dash"),
                    opacity=0.82,
                    hovertemplate="x: %{x:.2f}<br>Q(x): %{y:.2f}<extra>Candidate</extra>",
                )
            )
            fig.add_trace(
                go.Scatter(
                    x=[0],
                    y=[float(target)],
                    mode="markers",
                    showlegend=False,
                    marker=dict(
                        color=color,
                        size=10,
                        symbol="diamond-open",
                        line=dict(width=2, color=color),
                    ),
                    hovertemplate="Possible secret S = %{y:.2f}<extra>x = 0</extra>",
                )
            )

    if selected_points:
        fig.add_trace(
            go.Scatter(
                x=[x for x, _ in selected_points],
                y=[float(y) for _, y in selected_points],
                mode="markers+text",
                name="Selected shares",
                text=[f"K{x}" for x, _ in selected_points],
                textposition="top center",
                textfont=dict(color="#60A5FA", size=11),
                marker=dict(size=11, color="#60A5FA", symbol="circle"),
                hovertemplate="%{text}: (%{x}, %{y:.2f})<extra>Share</extra>",
            )
        )

    # Adaptive Y range clipping extreme tails while keeping all selected points visible
    if y_samples:
        lo, hi = float(np.percentile(y_samples, 4)), float(np.percentile(y_samples, 96))
        if selected_points:
            sel_y = [float(y) for _, y in selected_points]
            lo = min(lo, min(sel_y))
            hi = max(hi, max(sel_y))
        span = max(6.0, hi - lo)
        fig.update_yaxes(range=[lo - span * 0.22, hi + span * 0.22])

    fig.update_xaxes(range=[x_min, x_max], title_text="Holder coordinate (x)")
    fig.update_yaxes(title_text="Polynomial value f(x)")
    return apply_vault7_plotly_theme(fig, height=500), recovered_secret


def build_threshold_progression_chart(selected_count: int, k: int, n: int) -> go.Figure:
    """Graph B: Compact horizontal progression bar showing insufficient / threshold / redundant."""
    fig = go.Figure()
    color = "#34D399" if selected_count >= k else "#FBBF24"

    fig.add_trace(
        go.Bar(
            x=[selected_count],
            y=["Shares"],
            orientation="h",
            marker=dict(color=color),
            name=f"Selected ({selected_count}/{n})",
            hovertemplate=f"Selected: {selected_count} of {n} (Threshold: {k})<extra></extra>",
        )
    )
    fig.add_vline(
        x=k,
        line_width=2,
        line_dash="dot",
        line_color="#818CF8",
        annotation_text=f"Threshold k = {k}",
        annotation_position="top right",
    )
    fig.update_xaxes(range=[0, max(n, 2)], title_text="Participating shares")
    fig.update_yaxes(visible=False)
    fig = apply_vault7_plotly_theme(fig, height=130)
    fig.update_layout(margin=dict(l=16, r=20, t=34, b=36), showlegend=False)
    return fig


def build_finite_field_chart(
    selected_points: Sequence[Tuple[int, Number]],
    k: int,
    p: int,
) -> Tuple[go.Figure, Optional[int]]:
    """Graph C: Discrete finite-field GF(p) visualization (no continuous lines)."""
    fig = go.Figure()
    ready = len(selected_points) >= k
    recovered: Optional[int] = None

    if ready:
        recovered = int(reconstruct(selected_points, k, p))
        basis = selected_points[:k]
        xs_all = list(range(1, p))
        ys_all = [int(interpolate(basis, x, p)) for x in xs_all]
        fig.add_trace(
            go.Scatter(
                x=xs_all,
                y=ys_all,
                mode="markers",
                name=f"Evaluations mod {p}",
                marker=dict(color="rgba(148, 163, 184, 0.45)", size=7),
                hovertemplate="x: %{x}<br>f(x) mod p: %{y}<extra>GF(p)</extra>",
            )
        )
        fig.add_trace(
            go.Scatter(
                x=[0],
                y=[recovered],
                mode="markers+text",
                name=f"Recovered secret ({recovered})",
                text=[f"S = {recovered}"],
                textposition="middle right",
                textfont=dict(color="#34D399", size=12),
                marker=dict(size=14, color="#34D399", symbol="diamond"),
            )
        )
    else:
        fig.add_trace(
            go.Scatter(
                x=[0] * p,
                y=list(range(p)),
                mode="markers",
                name=f"All {p} secrets remain possible",
                marker=dict(
                    color="#A78BFA",
                    size=7,
                    symbol="diamond-open",
                ),
                hovertemplate="Candidate S = %{y} mod " + str(p) + "<extra>Ambiguous</extra>",
            )
        )

    if selected_points:
        fig.add_trace(
            go.Scatter(
                x=[x for x, _ in selected_points],
                y=[int(y) for _, y in selected_points],
                mode="markers+text",
                name="Selected shares",
                text=[f"K{x}" for x, _ in selected_points],
                textposition="top center",
                textfont=dict(color="#60A5FA", size=11),
                marker=dict(size=11, color="#60A5FA"),
            )
        )

    fig.update_xaxes(title_text=f"Coordinate x in GF({p})", range=[-0.6, p])
    fig.update_yaxes(title_text=f"Value mod {p}", range=[-1, p])
    return apply_vault7_plotly_theme(fig, height=480), recovered


def build_degree_exploration_chart(degree_k: int) -> go.Figure:
    """Graph D: Compact educational comparison for k = 2, 3, 4, or 5."""
    coeffs = demo(degree_k, 7, 6)
    xs = np.linspace(-1.0, 6.0, 180)
    ys = [float(evaluate(coeffs, float(x))) for x in xs]
    pts_x = list(range(1, degree_k + 1))
    pts_y = [float(evaluate(coeffs, x)) for x in pts_x]

    fig = go.Figure()
    fig.add_trace(
        go.Scatter(
            x=xs,
            y=ys,
            mode="lines",
            name=f"k={degree_k} (deg {degree_k - 1})",
            line=dict(color="#818CF8", width=2.8),
        )
    )
    fig.add_trace(
        go.Scatter(
            x=pts_x,
            y=pts_y,
            mode="markers",
            name=f"{degree_k} determining shares",
            marker=dict(color="#34D399", size=10),
        )
    )
    fig.add_trace(
        go.Scatter(
            x=[0],
            y=[6],
            mode="markers",
            name="Secret (0, S)",
            marker=dict(color="#FBBF24", size=12, symbol="diamond"),
        )
    )
    fig.update_xaxes(title_text="x")
    fig.update_yaxes(title_text="f(x)")
    return apply_vault7_plotly_theme(fig, height=300)
