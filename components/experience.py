"""
Modular loader and Streamlit Components v2 registration for the Friends New Year 2027 experience.
Mirrors the dreamy architecture of the Tina edition with a midnight purple & blue palette.
"""

from __future__ import annotations

import html
from pathlib import Path
from typing import Any

import streamlit as st

from data.content import (
    ENVELOPE_CONTENT,
    FINALE_CONTENT,
    INTRO_CONTENT,
    LETTER_CONTENT,
    REVEAL_CONTENT,
    SECRETS_CONTENT,
    YEAR_LABEL,
)

BASE_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = BASE_DIR / "assets"
CSS_DIR = ASSETS_DIR / "css"
JS_DIR = ASSETS_DIR / "js"
HTML_DIR = ASSETS_DIR / "html"

CSS_ORDER = ("tokens.css", "sky.css", "scenes.css", "responsive.css")
JS_ORDER = ("audio.js", "sky_canvas.js", "fireworks.js", "app.js")


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _esc(value: str) -> str:
    return html.escape(str(value), quote=True)


def _render_template(template: str, replacements: dict[str, str]) -> str:
    output = template
    for key, val in replacements.items():
        output = output.replace(f"{{{{{key}}}}}", val)
    return output


@st.cache_data(show_spinner=False)
def build_combined_css() -> str:
    return "\n\n".join(_read_text(CSS_DIR / name) for name in CSS_ORDER)


@st.cache_data(show_spinner=False)
def build_combined_js() -> str:
    return "\n\n".join(_read_text(JS_DIR / name) for name in JS_ORDER)


@st.cache_data(show_spinner=False)
def build_experience_html() -> str:
    envelope_lines = "\n".join(
        f'<p class="ny-env-letter-line">{_esc(line)}</p>'
        for line in ENVELOPE_CONTENT["lines"]
    )
    letter_paragraphs = "\n".join(
        f'<p class="ny-letter-p ny-reveal">{_esc(p)}</p>'
        for p in LETTER_CONTENT["paragraphs"]
    )
    secret_notes = "\n".join(
        f'<span class="ny-tiny-note">{_esc(note)}</span>'
        for note in SECRETS_CONTENT["button_secret"]["notes"]
    )

    tokens = {
        "YEAR_LABEL": _esc(YEAR_LABEL),
        "INTRO_GREETING": _esc(INTRO_CONTENT["greeting"]),
        "INTRO_SUBTITLE": _esc(INTRO_CONTENT["subtitle"]),
        "INTRO_CTA": _esc(INTRO_CONTENT["cta"]),
        "INTRO_SOUND_HINT": _esc(INTRO_CONTENT["sound_hint"]),
        "ENVELOPE_EYEBROW": _esc(ENVELOPE_CONTENT["eyebrow"]),
        "ENVELOPE_TITLE": _esc(ENVELOPE_CONTENT["title"]),
        "ENVELOPE_HINT": _esc(ENVELOPE_CONTENT["hint"]),
        "ENVELOPE_REPLAY": _esc(ENVELOPE_CONTENT["replay"]),
        "ENVELOPE_SALUTATION": _esc(ENVELOPE_CONTENT["salutation"]),
        "ENVELOPE_LINES_HTML": envelope_lines,
        "ENVELOPE_SIGNOFF": _esc(ENVELOPE_CONTENT["signoff"]),
        "ENVELOPE_CTA": _esc(ENVELOPE_CONTENT["cta"]),
        "REVEAL_HEADLINE": _esc(REVEAL_CONTENT["headline"]),
        "REVEAL_SUBHEADING": _esc(REVEAL_CONTENT["subheading"]),
        "REVEAL_TAP_HINT": _esc(REVEAL_CONTENT["tap_hint"]),
        "REVEAL_REPLAY_CTA": _esc(REVEAL_CONTENT["replay_cta"]),
        "REVEAL_NEXT_CTA": _esc(REVEAL_CONTENT["next_cta"]),
        "LETTER_EYEBROW": _esc(LETTER_CONTENT["eyebrow"]),
        "LETTER_TITLE": _esc(LETTER_CONTENT["title"]),
        "LETTER_SALUTATION": _esc(LETTER_CONTENT["salutation"]),
        "LETTER_PARAGRAPHS_HTML": letter_paragraphs,
        "LETTER_SIG_LEAD": _esc(LETTER_CONTENT["signature_lead"]),
        "LETTER_SIG_NAME": _esc(LETTER_CONTENT["signature_name"]),
        "SECRET_HEART_EYEBROW": _esc(SECRETS_CONTENT["heart_secret"]["eyebrow"]),
        "SECRET_HEART_TITLE": _esc(SECRETS_CONTENT["heart_secret"]["title"]),
        "SECRET_HEART_MESSAGE": _esc(SECRETS_CONTENT["heart_secret"]["message"]),
        "SECRET_HEART_FOOTER": _esc(SECRETS_CONTENT["heart_secret"]["footer"]),
        "SECRET_BTN_LABEL": _esc(SECRETS_CONTENT["button_secret"]["trigger_label"]),
        "SECRET_BTN_EYEBROW": _esc(SECRETS_CONTENT["button_secret"]["eyebrow"]),
        "SECRET_BTN_TITLE": _esc(SECRETS_CONTENT["button_secret"]["title"]),
        "SECRET_BTN_MESSAGE": _esc(SECRETS_CONTENT["button_secret"]["message"]),
        "SECRET_BTN_NOTES_HTML": secret_notes,
        "SECRET_BTN_BONUS": _esc(SECRETS_CONTENT["button_secret"]["bonus_label"]),
        "SECRET_FINAL_EYEBROW": _esc(SECRETS_CONTENT["final_secret"]["eyebrow"]),
        "SECRET_FINAL_TITLE": _esc(SECRETS_CONTENT["final_secret"]["title"]),
        "SECRET_FINAL_MESSAGE": _esc(SECRETS_CONTENT["final_secret"]["message"]),
        "SECRET_FINAL_FOOTER": _esc(SECRETS_CONTENT["final_secret"]["footer"]),
        "FINALE_HEADLINE": _esc(FINALE_CONTENT["headline"]),
        "FINALE_MESSAGE": _esc(FINALE_CONTENT["message"]),
        "FINALE_LINE_1": _esc(FINALE_CONTENT["closing_line_1"]),
        "FINALE_LINE_2": _esc(FINALE_CONTENT["closing_line_2"]),
        "FINALE_HEART_PROMPT": _esc(FINALE_CONTENT["heart_prompt"]),
        "FINALE_REPLAY": _esc(FINALE_CONTENT["replay"]),
    }

    intro_html = _render_template(_read_text(HTML_DIR / "intro.html"), tokens)
    envelope_html = _render_template(_read_text(HTML_DIR / "envelope.html"), tokens)
    reveal_html = _render_template(_read_text(HTML_DIR / "reveal.html"), tokens)
    letter_html = _render_template(_read_text(HTML_DIR / "letter.html"), tokens)
    finale_html = _render_template(_read_text(HTML_DIR / "finale.html"), tokens)
    modals_html = _render_template(_read_text(HTML_DIR / "modals.html"), tokens)

    return f"""
<div class="ny-root ny-locked">
  {intro_html}
  <main class="ny-journey">
    {envelope_html}
    {reveal_html}
    {letter_html}
    {finale_html}
  </main>
  {modals_html}
</div>
"""


def _get_registered_component():
    return st.components.v2.component(
        "friends_simple_new_year_2027",
        html=build_experience_html(),
        css=build_combined_css(),
        js=build_combined_js(),
        isolate_styles=False,
    )


def _sync_state_from_result(result: Any) -> None:
    if result is None:
        return
    exp_state = st.session_state.setdefault("ny_state", {})
    for key in (
        "entered",
        "envelope_opened",
        "reveal_seen",
        "letter_seen",
        "finale_seen",
        "secret_heart_found",
        "secret_button_found",
        "secret_final_found",
    ):
        val = getattr(result, key, None)
        if val is not None:
            exp_state[key] = bool(val)


def render_experience(exp_state: dict[str, bool]):
    renderer = _get_registered_component()
    noop = lambda: None  # noqa: E731
    result = renderer(
        key="friends_simple_ny_main",
        data={
            "state": exp_state,
            "hug_redeemed": SECRETS_CONTENT["button_secret"]["bonus_redeemed"],
            "heart_whispers": FINALE_CONTENT["heart_whispers"],
        },
        on_entered_change=noop,
        on_envelope_opened_change=noop,
        on_reveal_seen_change=noop,
        on_letter_seen_change=noop,
        on_finale_seen_change=noop,
        on_secret_heart_found_change=noop,
        on_secret_button_found_change=noop,
        on_secret_final_found_change=noop,
    )
    _sync_state_from_result(result)
    return result
