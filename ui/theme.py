"""Centralized theme and appearance state management."""

from pathlib import Path
import streamlit as st

DEFAULT_APPEARANCE = {
    "glass_opacity": 0.07,
    "glass_blur": 24,
    "border_opacity": 0.12,
    "ambient_intensity": 0.80,
    "reduced_motion": False,
    "explanation_mode": "Beginner",
}

_CSS_PATH = Path(__file__).resolve().parent.parent / "assets" / "styles.css"


def ensure_appearance_state() -> None:
    """Initialize appearance preferences in session state once."""
    if "appearance" not in st.session_state:
        st.session_state.appearance = dict(DEFAULT_APPEARANCE)


def inject_theme() -> None:
    """Load centralized stylesheet and apply user-configured CSS variables."""
    ensure_appearance_state()
    app = st.session_state.appearance

    base_css = _CSS_PATH.read_text(encoding="utf-8") if _CSS_PATH.exists() else ""
    overrides = f"""
    :root {{
        --glass-opacity: {float(app["glass_opacity"]):.3f};
        --glass-blur: {int(app["glass_blur"])}px;
        --glass-border-opacity: {float(app["border_opacity"]):.3f};
        --ambient-intensity: {float(app["ambient_intensity"]):.2f};
    }}
    """
    st.markdown(f"<style>{base_css}\n{overrides}</style>", unsafe_allow_html=True)
    if app.get("reduced_motion"):
        st.markdown(
            '<script>document.documentElement.classList.add("v7-reduced-motion");</script>',
            unsafe_allow_html=True,
        )
