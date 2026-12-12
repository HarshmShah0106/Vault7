"""Overview landing view for Vault7."""

import streamlit as st
from ui.charts import PLOTLY_CONFIG, build_threshold_progression_chart
from ui.components import render_glass_note, render_metric_strip, render_status_banner


def render_overview() -> None:
    """Render the minimalist Overview dashboard."""
    n = st.session_state.n
    k = st.session_state.k
    ids = st.session_state.ids
    ready = len(ids) >= k

    st.title("One secret. Multiple key holders.")
    st.markdown(
        "Vault7 demonstrates Shamir's Secret Sharing: any **k** of **n** authorized "
        "holders can mathematically reconstruct a master secret, while **k−1** or "
        "fewer shares reveal no information about it."
    )

    st.write("")
    if st.button("Open Shamir Visualizer", type="primary"):
        st.session_state.nav_page = "Shamir Visualizer"
        st.rerun()

    st.write("")
    render_metric_strip(
        [
            ("Total key holders", str(n)),
            ("Required shares", str(k)),
            ("Available shares", str(len(ids))),
            ("Simulated status", "Unlocked" if ready else "Locked"),
        ]
    )

    st.write("")
    render_status_banner(
        unlocked=ready,
        title="Threshold satisfied (Simulation)" if ready else "Vault locked (Simulation)",
        description=(
            f"All {k} required shares are participating. Open the Shamir Visualizer to inspect the reconstructed polynomial."
            if ready
            else f"{len(ids)} of {k} required shares selected. Select {k - len(ids)} more holder(s) to reach the threshold."
        ),
        badge=f"{len(ids)} / {k}",
    )

    st.write("")
    st.subheader("Threshold progression")
    fig = build_threshold_progression_chart(len(ids), k, n)
    st.plotly_chart(fig, use_container_width=True, config=PLOTLY_CONFIG)

    render_glass_note(
        "Educational Separation",
        "All values shown in this interface are synthetic demonstrations. Production encryption and key storage are intentionally separated.",
    )
