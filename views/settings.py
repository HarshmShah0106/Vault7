"""Minimal Appearance & Explanation Settings view."""

import streamlit as st
from ui.theme import DEFAULT_APPEARANCE, ensure_appearance_state


def render_settings() -> None:
    """Render appearance and educational mode settings."""
    ensure_appearance_state()
    app = st.session_state.appearance

    st.title("Settings")
    st.caption("Configure glassmorphism depth, ambient lighting, and explanation mode.")

    c1, c2 = st.columns(2)
    glass_opacity = c1.slider(
        "Glass opacity", 0.02, 0.24, float(app["glass_opacity"]), 0.01
    )
    glass_blur = c2.slider("Glass blur (px)", 0, 40, int(app["glass_blur"]), 2)

    c3, c4 = st.columns(2)
    border_opacity = c3.slider(
        "Border opacity", 0.02, 0.30, float(app["border_opacity"]), 0.01
    )
    ambient_intensity = c4.slider(
        "Ambient lighting intensity", 0.0, 1.0, float(app["ambient_intensity"]), 0.05
    )

    c5, c6 = st.columns(2)
    reduced_motion = c5.checkbox(
        "Reduced motion", value=bool(app["reduced_motion"])
    )
    explanation_mode = c6.radio(
        "Explanation style",
        ["Beginner", "Technical"],
        index=0 if app.get("explanation_mode", "Beginner") == "Beginner" else 1,
        horizontal=True,
    )

    updated = {
        "glass_opacity": glass_opacity,
        "glass_blur": glass_blur,
        "border_opacity": border_opacity,
        "ambient_intensity": ambient_intensity,
        "reduced_motion": reduced_motion,
        "explanation_mode": explanation_mode,
    }

    if updated != app:
        st.session_state.appearance = updated
        st.rerun()

    st.write("")
    if st.button("Reset appearance"):
        st.session_state.appearance = dict(DEFAULT_APPEARANCE)
        st.rerun()
