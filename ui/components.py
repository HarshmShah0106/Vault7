"""XSS-safe reusable glassmorphic UI components."""

import html
from typing import Iterable, Tuple
import streamlit as st


def render_metric_strip(items: Iterable[Tuple[str, str]]) -> None:
    """Render a compact horizontal metric strip without multiple bordered cards."""
    cells = []
    for label, value in items:
        cells.append(
            f'<div>'
            f'<div class="v7-metric-label">{html.escape(label)}</div>'
            f'<div class="v7-metric-value">{html.escape(value)}</div>'
            f'</div>'
        )
    st.markdown(
        f'<div class="v7-metric-strip">{"".join(cells)}</div>',
        unsafe_allow_html=True,
    )


def render_status_banner(unlocked: bool, title: str, description: str, badge: str = "") -> None:
    """Render a restrained locked (amber) or unlocked (emerald) status banner."""
    cls = "v7-status-unlocked" if unlocked else "v7-status-locked"
    badge_html = (
        f'<span class="v7-mono" style="font-size:0.78rem;color:var(--text-primary);'
        f'opacity:0.9;">{html.escape(badge)}</span>'
        if badge
        else ""
    )
    st.markdown(
        f'<div class="v7-status {cls}" role="status">'
        f'<div>'
        f'<div class="v7-status-title">{html.escape(title)}</div>'
        f'<div class="v7-status-desc">{html.escape(description)}</div>'
        f'</div>'
        f'{badge_html}'
        f'</div>',
        unsafe_allow_html=True,
    )


def render_glass_note(title: str, body: str) -> None:
    """Render a compact glassmorphic educational note."""
    st.markdown(
        f'<div class="v7-glass-compact">'
        f'<div style="font-size:0.84rem;font-weight:600;color:var(--text-primary);margin-bottom:4px;">'
        f'{html.escape(title)}</div>'
        f'<div style="font-size:0.82rem;color:var(--text-secondary);line-height:1.55;">'
        f'{html.escape(body)}</div>'
        f'</div>',
        unsafe_allow_html=True,
    )
