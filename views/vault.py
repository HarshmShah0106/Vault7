"""Master Vault simulation status view."""

import streamlit as st
from ui.charts import PLOTLY_CONFIG, build_threshold_progression_chart
from ui.components import render_glass_note, render_metric_strip, render_status_banner


def render_vault() -> None:
    """Render the Master Vault simulation view."""
    n = st.session_state.n
    k = st.session_state.k
    ids = st.session_state.ids
    ready = len(ids) >= k

    st.title("Master Vault")
    st.caption("Educational vault state synchronized with the Shamir Visualizer.")

    render_status_banner(
        unlocked=ready,
        title="Simulated Vault Unlocked" if ready else "Simulated Vault Locked",
        description=(
            f"Threshold quorum met ({len(ids)} of {k} shares active)."
            if ready
            else f"Requires {k - len(ids)} additional share(s) to satisfy the {k}-of-{n} threshold."
        ),
        badge="SIMULATION ONLY",
    )

    st.write("")
    render_metric_strip(
        [
            ("Vault state", "Unlocked" if ready else "Locked"),
            ("Required threshold", str(k)),
            ("Selected shares", str(len(ids))),
            ("Total holders", str(n)),
        ]
    )

    st.write("")
    st.plotly_chart(
        build_threshold_progression_chart(len(ids), k, n),
        use_container_width=True,
        config=PLOTLY_CONFIG,
    )

    if st.button("Open Shamir Visualizer", type="primary"):
        st.session_state.nav_page = "Shamir Visualizer"
        st.rerun()

    st.write("")
    render_glass_note(
        "Educational Simulation Notice",
        "Production AES-256-GCM encryption, authentication, and real secret storage are not enabled in this educational build.",
    )
