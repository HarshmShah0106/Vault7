"""Minimal collapsible sidebar navigation for Vault7."""

import streamlit as st

PAGES = [
    "Overview",
    "Master Vault",
    "Key Holders",
    "Shamir Visualizer",
    "Settings",
]

_NAV_LABELS = {
    "Overview": "Overview",
    "Master Vault": "Master Vault",
    "Key Holders": "Key Holders",
    "Shamir Visualizer": "Shamir Visualizer",
    "Settings": "Settings",
}


def render_sidebar() -> str:
    """Render minimal Vault7 brand header and 5-item navigation."""
    if "nav_page" not in st.session_state:
        st.session_state.nav_page = "Overview"

    with st.sidebar:
        st.markdown(
            """
            <div style="display:flex;align-items:center;gap:10px;padding:6px 4px 18px 4px;">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <circle cx="12" cy="11" r="2.2"/>
              </svg>
              <div>
                <div style="font-size:1rem;font-weight:600;color:#F1F5F9;letter-spacing:-0.02em;">Vault7</div>
                <div style="font-size:0.72rem;color:#94A3B8;">Threshold Lab</div>
              </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

        selected = st.radio(
            "Navigation",
            PAGES,
            index=PAGES.index(st.session_state.nav_page),
            format_func=lambda p: _NAV_LABELS[p],
            label_visibility="collapsed",
        )
        if selected != st.session_state.nav_page:
            st.session_state.nav_page = selected
            st.rerun()

        st.markdown(
            """
            <div style="margin-top:2rem;padding:12px;border-radius:12px;
                        border:1px solid rgba(148,163,184,0.12);
                        background:rgba(148,163,184,0.04);
                        font-size:0.74rem;color:#94A3B8;line-height:1.45;">
              Educational simulation using synthetic data only.
            </div>
            """,
            unsafe_allow_html=True,
        )

    return st.session_state.nav_page
