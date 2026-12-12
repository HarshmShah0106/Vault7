"""Shamir Visualizer — main interactive mathematical workspace."""

import math
from secrets import randbelow
import streamlit as st
from ui.charts import (
    PLOTLY_CONFIG,
    build_degree_exploration_chart,
    build_finite_field_chart,
    build_polynomial_reconstruction_chart,
    build_threshold_progression_chart,
)
from ui.components import render_metric_strip, render_status_banner
from vault7_math import demo, evaluate, field, prime_after


def _regenerate_polynomial(n: int, k: int, finite: bool) -> None:
    p = prime_after(max(n, 16))
    secret = randbelow(10) + 4
    st.session_state.secret = secret
    st.session_state.coeff = (
        field(k, p, secret) if finite else demo(k, n, secret)
    )


def render_visualizer() -> None:
    """Render the graph-first Shamir Visualizer workspace."""
    st.title("Shamir Visualizer")
    st.caption(
        "Compare fewer than k shares against k shares to see how polynomial ambiguity resolves."
    )

    # 1. Compact Threshold Configuration
    c1, c2, c3 = st.columns([1, 1, 1.4])
    new_n = int(c1.number_input("Total holders (n)", 2, 100, st.session_state.n))
    new_k = int(
        c2.number_input(
            "Required shares (k)",
            2,
            new_n,
            min(new_n, st.session_state.k),
        )
    )
    mode_choice = c3.radio(
        "Representation",
        ["Continuous graph", "Exact finite field"],
        index=1 if st.session_state.finite else 0,
        horizontal=True,
    )

    finite = mode_choice == "Exact finite field" or new_k > 9
    p = prime_after(max(new_n, 16))

    if (new_n, new_k, finite) != (
        st.session_state.n,
        st.session_state.k,
        st.session_state.finite,
    ):
        st.session_state.n = new_n
        st.session_state.k = new_k
        st.session_state.finite = finite
        st.session_state.ids = list(range(1, new_k))
        _regenerate_polynomial(new_n, new_k, finite)
        st.rerun()

    n = st.session_state.n
    k = st.session_state.k
    coeff = st.session_state.coeff
    ids = sorted([x for x in st.session_state.ids if 1 <= x <= n])
    pts = [(x, evaluate(coeff, x, p if finite else None)) for x in ids]
    ready = len(ids) >= k

    # 2. Primary Graph (Dominant Workspace Element)
    if finite:
        if k > 9:
            st.caption(
                f"High degree (k−1 = {k - 1}): using discrete finite-field GF({p}) points for numerical clarity."
            )
        fig, recovered = build_finite_field_chart(pts, k, p)
    else:
        fig, recovered = build_polynomial_reconstruction_chart(coeff, pts, k, n)

    st.plotly_chart(fig, use_container_width=True, config=PLOTLY_CONFIG)

    # 3. Dynamic Reconstruction Status
    if ready and recovered is not None:
        sec_str = f"{int(recovered)} (mod {p})" if finite else f"{float(recovered):g}"
        render_status_banner(
            unlocked=True,
            title=f"Threshold satisfied — Recovered synthetic secret: S = {sec_str}",
            description="Enough independent shares are available to determine a unique polynomial of degree at most k−1. Evaluating at x = 0 reveals the secret.",
            badge=f"{len(ids)} / {k} shares",
        )
    else:
        render_status_banner(
            unlocked=False,
            title=f"Vault locked — {k - len(ids)} more share(s) needed",
            description="Multiple valid curves pass through the available shares, each with a different possible secret at x = 0. There is not enough information to identify the original secret.",
            badge=f"{len(ids)} / {k} shares",
        )

    st.write("")

    # 4. Quick Actions + Interactive Key-Holder Selection
    qa1, qa2, qa3, qa4 = st.columns(4)
    if qa1.button(f"Select {k - 1} keys", use_container_width=True):
        st.session_state.ids = list(range(1, k))
        st.rerun()
    if qa2.button(f"Select {k} keys", type="primary", use_container_width=True):
        st.session_state.ids = list(range(1, k + 1))
        st.rerun()
    if qa3.button("Reset", use_container_width=True):
        st.session_state.ids = []
        st.rerun()
    if qa4.button("Generate new secret", use_container_width=True):
        _regenerate_polynomial(n, k, finite)
        st.session_state.ids = list(range(1, k))
        st.rerun()

    st.write("")
    st.markdown(
        f'<div style="font-size:0.84rem;font-weight:500;color:var(--text-primary);margin-bottom:8px;">'
        f'Key holders (degree &le; {k - 1})</div>',
        unsafe_allow_html=True,
    )

    if n <= 28:
        cols_per_row = 7
        for start in range(1, n + 1, cols_per_row):
            cols = st.columns(cols_per_row)
            for idx, holder_id in enumerate(
                range(start, min(start + cols_per_row, n + 1))
            ):
                selected = holder_id in ids
                label = f"K{holder_id} · Selected" if selected else f"K{holder_id} · Available"
                if cols[idx].button(
                    label,
                    key=f"tile_{holder_id}",
                    type="primary" if selected else "secondary",
                    use_container_width=True,
                ):
                    if selected:
                        st.session_state.ids = [x for x in ids if x != holder_id]
                    else:
                        st.session_state.ids = sorted(ids + [holder_id])
                    st.rerun()
    else:
        # Compact searchable multiselect for large holder counts (up to 100)
        chosen = st.multiselect(
            "Select participating holders",
            options=list(range(1, n + 1)),
            default=ids,
            format_func=lambda x: f"K{x}",
        )
        if sorted(chosen) != ids:
            st.session_state.ids = sorted(chosen)
            st.rerun()

    st.write("")
    render_metric_strip(
        [
            ("Participating", f"{len(ids)} / {k}"),
            ("Max polynomial degree", str(k - 1)),
            ("Tolerated offline", str(n - k)),
            ("Unlocking teams C(n,k)", f"{math.comb(n, k):,}"),
        ]
    )

    st.caption(
        "Continuous curves illustrate polynomial reconstruction. Actual Shamir Secret Sharing operates in finite fields GF(p) to guarantee information-theoretic secrecy."
    )

    # 5. Secondary Visualizations & Expandable Explanation
    with st.expander("How does this work?"):
        mode = st.session_state.appearance.get("explanation_mode", "Beginner")
        if mode == "Beginner":
            st.write(
                "**Step 1:** The secret is hidden at `x = 0` on a curve of degree `k - 1`.\n\n"
                "**Step 2:** With fewer than `k` points, many valid curves pass through the same shares—so the secret cannot be identified.\n\n"
                "**Step 3:** With `k` distinct shares, Lagrange interpolation locks in the unique curve and reveals `f(0)`."
            )
        else:
            st.latex(r"f(x) = S + a_1 x + \cdots + a_{k-1} x^{k-1}, \qquad f(0) = S")
            st.latex(
                r"S = \sum_{j=1}^{k} y_j \prod_{m \ne j} \frac{-x_m}{x_j - x_m}"
            )
            st.write(
                f"Any `k = {k}` distinct points uniquely determine a polynomial of degree at most `{k - 1}` over a field. "
                f"Over finite field `GF({p})`, coefficients are sampled uniformly at random so `k - 1` shares leak zero information."
            )

        st.markdown("**Threshold progression**")
        st.plotly_chart(
            build_threshold_progression_chart(len(ids), k, n),
            use_container_width=True,
            config=PLOTLY_CONFIG,
        )

        st.markdown("**Explore polynomial degree (k = 2 to 5)**")
        deg_k = st.select_slider(
            "Threshold k",
            options=[2, 3, 4, 5],
            value=min(5, max(2, k)),
            format_func=lambda v: f"k={v} (deg {v - 1})",
        )
        st.plotly_chart(
            build_degree_exploration_chart(int(deg_k)),
            use_container_width=True,
            config=PLOTLY_CONFIG,
        )
