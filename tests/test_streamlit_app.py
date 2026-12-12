"""End-to-end Streamlit AppTest suite for Vault7 navigation, visualizer, and edge cases."""

from pathlib import Path
from streamlit.testing.v1 import AppTest

APP_PATH = str(Path(__file__).resolve().parent.parent / "app.py")


def test_overview_renders_and_navigates_to_visualizer() -> None:
    at = AppTest.from_file(APP_PATH, default_timeout=15)
    at.run()
    assert not at.exception
    assert any("One secret. Multiple key holders." in t.value for t in at.title)

    open_btn = [b for b in at.button if "Open Shamir Visualizer" in b.label][0]
    open_btn.click().run()
    assert not at.exception
    assert any("Shamir Visualizer" in t.value for t in at.title)


def test_visualizer_four_vs_five_and_quick_actions() -> None:
    at = AppTest.from_file(APP_PATH, default_timeout=15)
    at.run()
    at.session_state.nav_page = "Shamir Visualizer"
    at.run()
    assert not at.exception

    # Default is 4 of 5 shares (locked)
    assert len(at.session_state.ids) == 4

    # Click Select 5 keys -> unlocks
    btn_5 = [b for b in at.button if b.label == "Select 5 keys"][0]
    btn_5.click().run()
    assert not at.exception
    assert len(at.session_state.ids) == 5

    # Click Reset -> empty selection (0 shares)
    btn_reset = [b for b in at.button if b.label == "Reset"][0]
    btn_reset.click().run()
    assert not at.exception
    assert at.session_state.ids == []

    # Click Select 4 keys -> 4 shares
    btn_4 = [b for b in at.button if b.label == "Select 4 keys"][0]
    btn_4.click().run()
    assert not at.exception
    assert len(at.session_state.ids) == 4


def test_all_five_pages_render_without_exceptions() -> None:
    at = AppTest.from_file(APP_PATH, default_timeout=15)
    at.run()

    for page in ["Overview", "Master Vault", "Key Holders", "Shamir Visualizer", "Settings"]:
        at.session_state.nav_page = page
        at.run()
        assert not at.exception, f"Exception on page {page}: {at.exception}"
