"""
Friends New Year 2027 — Interactive Midnight Surprise Website.
Same dreamy, cinematic architecture as the Tina edition, crafted for friends.

Run locally with:
    streamlit run app.py
"""

from __future__ import annotations

import streamlit as st

from components import render_experience
from data.content import APP_TITLE

st.set_page_config(
    page_title=APP_TITLE,
    page_icon="🌙",
    layout="wide",
    initial_sidebar_state="collapsed",
)


def _init_session_state() -> None:
    if "ny_state" not in st.session_state:
        st.session_state["ny_state"] = {
            "entered": False,
            "envelope_opened": False,
            "reveal_seen": False,
            "letter_seen": False,
            "finale_seen": False,
            "secret_heart_found": False,
            "secret_button_found": False,
            "secret_final_found": False,
        }


def main() -> None:
    _init_session_state()
    render_experience(exp_state=st.session_state["ny_state"])


if __name__ == "__main__":
    main()
