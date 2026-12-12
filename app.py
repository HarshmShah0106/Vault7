"""Vault7 — Interactive Shamir's Secret Sharing Visualizer (Streamlit Entry Point)."""

from secrets import randbelow
import streamlit as st

from ui.navigation import render_sidebar
from ui.theme import inject_theme
from vault7_math import demo
from views.key_holders import render_key_holders
from views.overview import render_overview
from views.settings import render_settings
from views.vault import render_vault
from views.visualizer import render_visualizer

st.set_page_config(
    page_title="Vault7 — Threshold Cryptography",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded",
)


def _init_session_state() -> None:
    if "n" not in st.session_state:
        st.session_state.n = 7
    if "k" not in st.session_state:
        st.session_state.k = 5
    if "finite" not in st.session_state:
        st.session_state.finite = False
    if "ids" not in st.session_state:
        st.session_state.ids = [1, 2, 3, 4]
    if "secret" not in st.session_state:
        st.session_state.secret = randbelow(10) + 4
    if "coeff" not in st.session_state:
        st.session_state.coeff = demo(
            st.session_state.k, st.session_state.n, st.session_state.secret
        )


def main() -> None:
    _init_session_state()
    inject_theme()
    page = render_sidebar()

    if page == "Overview":
        render_overview()
    elif page == "Master Vault":
        render_vault()
    elif page == "Key Holders":
        render_key_holders()
    elif page == "Shamir Visualizer":
        render_visualizer()
    elif page == "Settings":
        render_settings()


if __name__ == "__main__":
    main()
