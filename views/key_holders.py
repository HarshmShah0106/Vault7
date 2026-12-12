"""Key Holders directory synchronized with Shamir Visualizer."""

import streamlit as st
from ui.components import render_glass_note, render_metric_strip
from vault7_math import evaluate, prime_after


def render_key_holders() -> None:
    """Render synchronized key holder list with pagination for large n."""
    n = st.session_state.n
    k = st.session_state.k
    finite = st.session_state.finite
    coeff = st.session_state.coeff
    ids = sorted([x for x in st.session_state.ids if 1 <= x <= n])
    p = prime_after(max(n, 16))

    st.title("Key Holders")
    st.caption(
        "Participate or withdraw holders below. Unselected share values remain hidden."
    )

    render_metric_strip(
        [
            ("Total holders", str(n)),
            ("Active participants", str(len(ids))),
            ("Required quorum", str(k)),
            ("Field", f"GF({p})" if finite else "Real (Demo)"),
        ]
    )

    st.write("")
    search = st.text_input("Filter holders (e.g. K3 or 12)", value="").strip().upper()

    all_holders = list(range(1, n + 1))
    if search:
        filtered = [h for h in all_holders if search in f"K{h}"]
    else:
        filtered = all_holders

    page_size = 20
    total_pages = max(1, (len(filtered) + page_size - 1) // page_size)
    page_num = 1
    if total_pages > 1:
        page_num = int(st.number_input("Page", 1, total_pages, 1))

    start_idx = (page_num - 1) * page_size
    visible = filtered[start_idx : start_idx + page_size]

    for holder_id in visible:
        selected = holder_id in ids
        col_id, col_status, col_coord, col_btn = st.columns([1.2, 1.5, 2.2, 1.3])
        col_id.markdown(f"**K{holder_id}**")
        col_status.markdown("Selected" if selected else "Available")
        if selected:
            y_val = evaluate(coeff, holder_id, p if finite else None)
            coord_str = f"({holder_id}, {int(y_val)})" if finite else f"({holder_id}, {float(y_val):.2f})"
            col_coord.code(coord_str)
        else:
            col_coord.caption("Hidden until selected")

        if col_btn.button(
            "Remove" if selected else "Select",
            key=f"kh_btn_{holder_id}",
            type="secondary" if selected else "primary",
            use_container_width=True,
        ):
            if selected:
                st.session_state.ids = [x for x in ids if x != holder_id]
            else:
                st.session_state.ids = sorted(ids + [holder_id])
            st.rerun()

    st.write("")
    render_glass_note(
        "Synchronized State",
        "Selections made here immediately update the Shamir Visualizer and Master Vault simulation.",
    )
