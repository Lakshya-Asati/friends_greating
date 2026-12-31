"""
NEW YEAR 2027 — Interactive Midnight Celebration Website
Run with: streamlit run app.py
"""

from __future__ import annotations

import base64
import copy
import json
import zlib
from pathlib import Path
from typing import Any
from urllib.parse import quote

import streamlit as st

try:
    import streamlit.components.v1 as components
except ImportError:  # pragma: no cover
    components = None

# ---------------------------------------------------------------------------
# PATHS & ASSET HELPERS
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / "assets"
ICON_PATH = ASSETS_DIR / "images" / "icon_2027.png"
AMBIENT_AUDIO_PATH = ASSETS_DIR / "sounds" / "ambient.mp3"

st.set_page_config(
    page_title="Happy New Year 2027! ✨",
    page_icon=str(ICON_PATH) if ICON_PATH.exists() else "🎆",
    layout="wide",
    initial_sidebar_state="collapsed",
)


# ---------------------------------------------------------------------------
# DEFAULT CONTENT & PRESETS
# ---------------------------------------------------------------------------
DEFAULT_CONFIG: dict[str, Any] = {
    "friendName": "You Legends",
    "senderName": "Your Favorite Person",
    "personalGreeting": "",
    "appreciation": [
        "Thanks for tolerating my nonsense.",
        "Thanks for all the random conversations.",
        "Thanks for making ordinary days memorable.",
        "Thanks for being part of my journey.",
        "Here's to more laughter and unforgettable memories.",
    ],
    "memories": [
        "2 AM existential talks 🌙",
        "Unplanned food runs 🍕",
        "Inside jokes nobody gets 😂",
        "Voice notes that turned into podcasts 🎙️",
        "Surviving 2026 chaos together 🔥",
    ],
    "roasts": [
        "Your brain deserves a software update.",
        "Your decisions need adult supervision.",
        "Your reply speed belongs in a museum.",
        "Somehow, you survived another year. Congratulations.",
        "Your contribution to my mental peace is questionable.",
    ],
    "awards": [
        {"title": "Most Dramatic Person", "emoji": "🏆", "winner": "You already know who", "note": "Oscar-worthy plot twists daily."},
        {"title": "Professional Overthinker", "emoji": "🧠", "winner": "Resident 3 AM Thinker", "note": "Solved 400 fake scenarios before breakfast."},
        {"title": "CEO of Bad Decisions", "emoji": "💀", "winner": "Chief Chaos Officer", "note": "Unmatched confidence, questionable execution."},
        {"title": "Best Person to Call at 2 AM", "emoji": "🌙", "winner": "The Real MVP", "note": "Shows up with advice and zero judgment."},
        {"title": "Human Google", "emoji": "😂", "winner": "Walking Encyclopedia", "note": "Somehow knows random facts instantly."},
        {"title": "Certified Mood Maker", "emoji": "❤️", "winner": "Official Vibe Director", "note": "Turns boring days into core memories."},
    ],
    "mysteryMessage": (
        "Okay, I knew you had zero impulse control and would press it immediately 😂 "
        "Here's the truth: you're genuinely one of the coolest, funniest humans I know. "
        "Don't let it go to your head."
    ),
    "easterEggMessage": (
        "WHOA! You actually found the hidden star! ✨ Since you pay attention to details: "
        "may your 2027 be packed with main-character energy, ridiculous luck, late-night laughs, "
        "and zero Wi-Fi drops."
    ),
    "secretNote": (
        "Plot twist: behind every single roast on this page is someone who genuinely appreciates you "
        "more than they ever say out loud. Thank you for making 2026 lighter, louder, and unforgettable. "
        "Here's to us in 2027! ❤️"
    ),
    "finalNote": "",
}

PRESETS: dict[str, dict[str, Any]] = {
    "Squad Edition (Default)": DEFAULT_CONFIG,
    "Best Friend Edition": {
        **DEFAULT_CONFIG,
        "friendName": "Bestie",
        "personalGreeting": "Out of everyone on this planet, I'm ridiculously glad I got stuck with you.",
        "memories": [
            "Ranting for hours & solving nothing ☕",
            "Screenshot-and-analyze sessions 📱",
            "Laughing until we couldn't breathe 😭",
            "Late-night drive playlists 🎶",
        ],
        "awards": [
            {"title": "Most Dramatic Person", "emoji": "🏆", "winner": "Bestie (Respectfully)", "note": "Could narrate a grocery run like a thriller."},
            {"title": "Professional Overthinker", "emoji": "🧠", "winner": "Us Both", "note": "Team effort overthinking one text."},
            {"title": "CEO of Bad Decisions", "emoji": "💀", "winner": "Definitely You", "note": "And I'll still back you up."},
            {"title": "Best Person to Call at 2 AM", "emoji": "🌙", "winner": "Always You", "note": "First call, every single time."},
            {"title": "Human Google", "emoji": "😂", "winner": "Detective Bestie", "note": "Finds info faster than the FBI."},
            {"title": "Certified Mood Maker", "emoji": "❤️", "winner": "My Day One", "note": "Instant mood reset button."},
        ],
    },
    "Chaotic Roommate Edition": {
        **DEFAULT_CONFIG,
        "friendName": "Roommate",
        "personalGreeting": "Thank you for surviving another year living with me (and vice versa).",
        "roasts": [
            "Your sleep schedule violates three laws of physics.",
            "Your 'I'll clean it tomorrow' has been pending since March.",
            "Your brain deserves a software update.",
            "Your midnight snack choices need adult supervision.",
            "Somehow, we didn't burn the kitchen down. Legends.",
        ],
    },
}


# ---------------------------------------------------------------------------
# SHAREABLE LINK ENCODING / DECODING
# ---------------------------------------------------------------------------
def encode_config(cfg: dict[str, Any]) -> str:
    compact = json.dumps(cfg, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    compressed = zlib.compress(compact, level=9)
    return base64.urlsafe_b64encode(compressed).decode("ascii").rstrip("=")


def decode_config(token: str) -> dict[str, Any] | None:
    try:
        padded = token + "=" * (-len(token) % 4)
        raw = zlib.decompress(base64.urlsafe_b64decode(padded.encode("ascii")))
        parsed = json.loads(raw.decode("utf-8"))
        if isinstance(parsed, dict):
            merged = copy.deepcopy(DEFAULT_CONFIG)
            for key in DEFAULT_CONFIG:
                if key in parsed and parsed[key] is not None:
                    merged[key] = parsed[key]
            return merged
    except Exception:
        return None
    return None


def load_initial_config() -> dict[str, Any]:
    qp = st.query_params
    data_param = qp.get("data", "")
    if isinstance(data_param, list):
        data_param = data_param[0] if data_param else ""

    if data_param:
        decoded = decode_config(data_param)
        if decoded:
            return decoded

    cfg = copy.deepcopy(DEFAULT_CONFIG)
    if qp.get("to"):
        cfg["friendName"] = str(qp.get("to"))[:60]
    if qp.get("from"):
        cfg["senderName"] = str(qp.get("from"))[:60]
    if qp.get("msg"):
        cfg["personalGreeting"] = str(qp.get("msg"))[:260]
    return cfg


def read_asset_text(rel_path: str) -> str:
    return (ASSETS_DIR / rel_path).read_text(encoding="utf-8")


def get_ambient_audio_data() -> str:
    if AMBIENT_AUDIO_PATH.exists() and AMBIENT_AUDIO_PATH.stat().st_size < 6 * 1024 * 1024:
        b64 = base64.b64encode(AMBIENT_AUDIO_PATH.read_bytes()).decode("ascii")
        return f"data:audio/mpeg;base64,{b64}"
    return ""


def build_share_url(base_url: str, cfg: dict[str, Any]) -> str:
    base = (base_url or "http://localhost:8501").rstrip("/")
    token = encode_config(cfg)
    return f"{base}/?data={quote(token, safe='-_.~')}"


def build_experience_html(cfg: dict[str, Any], share_url: str) -> str:
    css = read_asset_text("css/styles.css")
    audio_js = read_asset_text("js/audio.js")
    particles_js = read_asset_text("js/particles.js")
    app_js = read_asset_text("js/app.js")

    payload = copy.deepcopy(cfg)
    payload["shareUrl"] = share_url
    ambient = get_ambient_audio_data()
    if ambient:
        payload["ambientAudioData"] = ambient

    # Prevent closing </script> injection inside JSON script tag
    safe_json = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Happy New Year 2027!</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Outfit:wght@400;500;600;700&family=Syne:wght@700;800&display=swap" rel="stylesheet" />
  <style>
{css}
  </style>
</head>
<body>
  <!-- Ambient Aurora Backdrop -->
  <div class="aurora-layer" aria-hidden="true">
    <div class="aurora-orb orb-1"></div>
    <div class="aurora-orb orb-2"></div>
    <div class="aurora-orb orb-3"></div>
  </div>

  <!-- Optimized Full-Screen Canvas (Stars, Embers, Fireworks, Confetti) -->
  <canvas id="sky-canvas" aria-label="Interactive midnight sky fireworks canvas"></canvas>
  <div class="noise-overlay" aria-hidden="true"></div>
  <div id="portal-flash" aria-hidden="true"></div>

  <!-- Top-Left Brand Pill -->
  <button id="hud-brand" class="hud-brand" type="button" title="Back to top">
    <span class="live-dot"></span>
    <span>2027 Edition</span>
  </button>

  <!-- Floating Glass HUD Controls -->
  <div class="hud-bar" role="toolbar" aria-label="Experience controls">
    <button id="easter-egg-hud" class="secret-star-btn" type="button" title="Hmm... what does this star do?" aria-label="Secret hidden star">✦</button>
    <button id="hud-fireworks" class="hud-btn icon-only" type="button" title="Launch fireworks" aria-label="Launch fireworks">🎆</button>
    <button id="sound-toggle" class="hud-btn sound-on" type="button" aria-pressed="true" aria-label="Sound always on">
      <span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span></span>
      <span id="sound-label" class="hud-label-hide-sm">Sound On</span>
    </button>
  </div>

  <!-- Desktop Vertical Section Progress Dots -->
  <nav id="side-nav" class="side-nav" aria-label="Section navigation">
    <button class="nav-dot active" data-target="hero" data-label="Reveal" aria-label="Jump to Reveal"></button>
    <button class="nav-dot" data-target="appreciation" data-label="Appreciation" aria-label="Jump to Appreciation"></button>
    <button class="nav-dot" data-target="roasts" data-label="Roasts" aria-label="Jump to Roasts"></button>
    <button class="nav-dot" data-target="awards" data-label="Awards" aria-label="Jump to Awards"></button>
    <button class="nav-dot" data-target="surprises" data-label="Surprises" aria-label="Jump to Surprises"></button>
    <button class="nav-dot" data-target="finale" data-label="Finale" aria-label="Jump to Finale"></button>
  </nav>

  <!-- ================================================================
       OPENING CINEMATIC EXPERIENCE
       ================================================================ -->
  <section id="opening" aria-label="New Year introduction">
    <div class="opening-inner">
      <div class="countdown-orbital" aria-hidden="true">
        <svg class="orbital-svg" viewBox="0 0 120 120">
          <defs>
            <linearGradient id="orbitalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef08a" />
              <stop offset="50%" stop-color="#ec4899" />
              <stop offset="100%" stop-color="#38bdf8" />
            </linearGradient>
          </defs>
          <circle class="orbital-ring-bg" cx="60" cy="60" r="50"></circle>
          <circle class="orbital-ring-progress" cx="60" cy="60" r="50"></circle>
        </svg>
        <div class="orbital-core">
          <span id="orbital-num" class="orbital-num">03</span>
          <span id="orbital-label" class="orbital-label">STAND BY</span>
        </div>
      </div>

      <span class="eyebrow-pill">✨ MIDNIGHT TRANSMISSION • 2027</span>
      <h1 class="opening-title">WAIT... BEFORE YOU SCROLL 👀</h1>
      <p class="opening-sub">Someone wanted to make your New Year a little more special.</p>
      <p id="opening-for" class="opening-for-tag"></p>

      <button id="enter-btn" class="btn-glow" type="button">
        <span>LET'S GOOO 🚀</span>
      </button>

      <p class="opening-hint">Tip: sound is always on • tap the sky anytime</p>
    </div>
  </section>

  <!-- ================================================================
       MAIN CELEBRATION EXPERIENCE
       ================================================================ -->
  <main id="main-experience">

    <!-- 1. EPIC NEW YEAR REVEAL -->
    <section id="hero">
      <div class="hero-inner">
        <div class="hero-badge-row hero-stagger">
          <span id="hero-recipient" class="recipient-pill">For You Legends ✨</span>
          <span class="countdown-pill">
            <span class="cd-live" aria-hidden="true"></span>
            <span id="cd-text">COUNTING DOWN TO 2027</span>
          </span>
        </div>

        <div class="year-mega-wrap hero-stagger">
          <div class="year-mega-glow" aria-hidden="true"></div>
          <div class="year-mega">2027</div>
        </div>

        <h1 class="hero-heading hero-stagger">HAPPY NEW YEAR 2027! 🎉</h1>
        <p class="hero-sub hero-stagger">New year. New memories. Same crazy people.</p>
        <p id="hero-greeting" class="hero-greeting hero-stagger" style="display:none;"></p>

        <div class="hero-actions hero-stagger">
          <button id="hero-fireworks-btn" class="btn-glow" type="button">Launch Fireworks 🎆</button>
          <button id="scroll-down-btn" class="btn-glass" type="button">Start the Show ↓</button>
        </div>

        <span class="sky-tap-hint hero-stagger">✨ Tap anywhere in the night sky to ignite fireworks</span>
      </div>
    </section>

    <!-- 2. FRIENDSHIP APPRECIATION -->
    <section id="appreciation" class="section-shell">
      <header class="section-head reveal-item">
        <span class="section-eyebrow">Chapter 01 • Appreciation</span>
        <h2 class="section-title">To the people who made life less boring ❤️</h2>
        <p class="section-desc">A quick reminder before the chaos of 2027 officially begins.</p>
      </header>

      <div id="appreciation-grid" class="appreciation-grid"></div>

      <div id="memories-wrap" class="memories-wrap reveal-item">
        <div class="memories-label">✨ Core 2026 Memories Unlocked</div>
        <div id="memories-list" class="memories-list"></div>
      </div>
    </section>

    <!-- 3. THE ROAST SECTION -->
    <section id="roasts" class="section-shell">
      <header class="section-head reveal-item">
        <span class="section-eyebrow">Chapter 02 • With Love &amp; Zero Mercy</span>
        <h2 class="section-title">Things I need to tell you before 2027...</h2>
        <p class="section-desc">Tap each classified dossier to unseal a totally fair, legally harmless roast.</p>
      </header>

      <div class="toolbar-row reveal-item">
        <span id="roast-counter" class="counter-pill">0 / 5 Roasts Exposed</span>
        <button id="reveal-all-roasts" class="btn-glass" type="button">Reveal All 🔥</button>
      </div>

      <div id="roast-grid" class="roast-grid"></div>
    </section>

    <!-- 4. FRIENDSHIP AWARDS CEREMONY -->
    <section id="awards" class="section-shell">
      <header class="section-head reveal-item">
        <span class="section-eyebrow">Chapter 03 • The 2027 Galactic Awards</span>
        <h2 class="section-title">Official Friendship Awards 🏆</h2>
        <p class="section-desc">Cue the spotlight. Tap each trophy to unveil the undisputed champion.</p>
      </header>

      <div class="toolbar-row reveal-item">
        <span id="award-counter" class="counter-pill">0 / 6 Trophies Presented</span>
        <button id="reveal-all-awards" class="btn-glass" type="button">Unveil All Winners 🏆</button>
      </div>

      <div id="awards-grid" class="awards-grid"></div>
    </section>

    <!-- 5. SECRET SURPRISES -->
    <section id="surprises" class="section-shell">
      <header class="section-head reveal-item">
        <span class="section-eyebrow">Chapter 04 • Classified Extras</span>
        <h2 class="section-title">Secret Surprises Waiting Inside</h2>
        <p class="section-desc">Because one surprise wasn't nearly dramatic enough. (Psst… there's also a hidden star and a secret code.)</p>
      </header>

      <div class="surprises-grid">
        <!-- Surprise 1: Mysterious Button -->
        <article class="surprise-card reveal-item">
          <span class="surprise-tag">Warning • High Temptation</span>
          <h3 class="surprise-title">The Mysterious Button</h3>
          <p class="surprise-desc">Seriously, do not press this unless you want immediate consequences.</p>
          <button id="mystery-btn" class="btn-danger-mystery" type="button">DO NOT PRESS ⚠️</button>
        </article>

        <!-- Surprise 2: Random Funny Quote Generator -->
        <article class="surprise-card reveal-item">
          <span class="surprise-tag">Infinite Chaos Engine</span>
          <h3 class="surprise-title">Friendship Truth Generator</h3>
          <div id="quote-text" class="quote-box">"Loading certified wisdom..."</div>
          <div class="surprise-btn-row">
            <button id="next-quote-btn" class="btn-glass" type="button">Next Quote 🎲</button>
            <button id="copy-quote-btn" class="btn-glass" type="button">Copy 📋</button>
          </div>
        </article>

        <!-- Surprise 3: Unexpected Fireworks Show -->
        <article class="surprise-card reveal-item">
          <span class="surprise-tag">Pyrotechnic Override</span>
          <h3 class="surprise-title">Unexpected Fireworks Show</h3>
          <p class="surprise-desc">Fire a massive multi-wave golden &amp; neon barrage across the entire screen right now.</p>
          <button id="surprise-fireworks-btn" class="btn-glow" type="button">Grand Finale 🎆</button>
        </article>

        <!-- Surprise 4: Secret Final Appreciation Envelope -->
        <article class="surprise-card reveal-item">
          <span class="surprise-tag">Locked VIP Letter</span>
          <h3 class="surprise-title">Secret Appreciation Note</h3>
          <p class="surprise-desc">Break the wax seal to unlock the note I almost kept to myself.</p>
          <div id="secret-envelope" class="envelope-wrap" role="button" tabindex="0" aria-label="Unlock secret appreciation note">
            <div class="envelope-closed">
              <span class="wax-seal">🔒</span>
              <strong>Tap to Unlock Secret Note</strong>
            </div>
            <div class="envelope-opened">
              <p id="secret-note-text"></p>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 6. EMOTIONAL FINAL MESSAGE -->
    <section id="finale" class="section-shell">
      <div class="finale-card reveal-item">
        <span class="section-eyebrow">Final Chapter • Real Talk</span>
        <p class="finale-kicker">Jokes apart...</p>
        <p class="finale-paragraph">
          Thank you for being a part of my 2026. Life gets complicated, but having good people around makes everything a little better.
        </p>
        <p class="finale-paragraph">
          May 2027 bring you happiness, success, good health, unexpected opportunities and countless reasons to smile.
        </p>
        <p class="finale-stay">Stay crazy. Stay awesome. Don't change too much.</p>
        <h2 class="finale-headline">HAPPY NEW YEAR, YOU LEGENDS! ❤️</h2>
        <p id="finale-custom-note" class="finale-custom-note" style="display:none;"></p>
        <p id="finale-signature" class="finale-signature"></p>

        <div class="finale-actions">
          <button id="finale-fireworks-btn" class="btn-glow" type="button">Replay Fireworks 🎆</button>
          <button id="share-btn" class="btn-glass" type="button">Copy Share Link ↗</button>
          <button id="replay-opening-btn" class="btn-glass" type="button">Replay Intro ↺</button>
        </div>
      </div>
    </section>

    <footer class="site-footer">
      <span>Made with chaos, code &amp; appreciation for 2027</span>
      <button id="easter-egg-footer" class="secret-star-btn" type="button" title="Tiny twinkling star..." aria-label="Hidden footer Easter egg">✦</button>
    </footer>
  </main>

  <!-- Surprise / Easter Egg Modal -->
  <div id="surprise-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-card">
      <button id="modal-close-x" class="modal-close-x" type="button" aria-label="Close modal">✕</button>
      <div id="modal-emoji" class="modal-emoji">🎁</div>
      <span id="modal-eyebrow" class="modal-eyebrow">SURPRISE</span>
      <h3 id="modal-title" class="modal-title">Unlocked!</h3>
      <p id="modal-body" class="modal-body"></p>
      <button id="modal-ok-btn" class="btn-glow" type="button">Awesome! ✨</button>
    </div>
  </div>

  <!-- Toast -->
  <div id="toast" role="status" aria-live="polite"></div>

  <!-- Safe Config Payload -->
  <script id="ny-config" type="application/json">{safe_json}</script>

  <!-- GSAP + ScrollTrigger (with graceful pure-JS fallback if offline) -->
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>

  <!-- Experience Scripts -->
  <script>
{audio_js}
  </script>
  <script>
{particles_js}
  </script>
  <script>
{app_js}
  </script>
</body>
</html>
"""


# ---------------------------------------------------------------------------
# SESSION STATE & INITIALIZATION
# ---------------------------------------------------------------------------
if "ny_config" not in st.session_state:
    st.session_state.ny_config = load_initial_config()

cfg: dict[str, Any] = st.session_state.ny_config

# ---------------------------------------------------------------------------
# FULL-BLEED MIDNIGHT STYLING FOR STREAMLIT SHELL (NO SIDEBAR)
# ---------------------------------------------------------------------------
st.markdown(
    """
    <style>
      /* Make main viewport pure 100vw x 100dvh with zero white borders or double scrollbars */
      html, body, .stApp {
        background: #030510 !important;
        color: #f8fafc !important;
        overflow: hidden !important;
        height: 100dvh !important;
      }
      header[data-testid="stHeader"] {
        background: transparent !important;
        height: 0 !important;
        min-height: 0 !important;
      }
      #MainMenu, footer, [data-testid="stToolbar"], [data-testid="stDecoration"], [data-testid="stStatusWidget"],
      [data-testid="stSidebar"], [data-testid="stExpandSidebarButton"], [data-testid="collapsedControl"] {
        display: none !important;
      }
      .block-container, [data-testid="stMainBlockContainer"] {
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100% !important;
        height: 100dvh !important;
        overflow: hidden !important;
      }
      iframe {
        display: block !important;
        width: 100% !important;
        height: 100dvh !important;
        border: none !important;
        background: #030510 !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# RENDER FULL-SCREEN CINEMATIC EXPERIENCE
# ---------------------------------------------------------------------------
base_url = "http://localhost:8501"
active_share_url = build_share_url(base_url, st.session_state.ny_config)
html_doc = build_experience_html(st.session_state.ny_config, active_share_url)
if hasattr(st, "iframe"):
    st.iframe(html_doc, width="stretch", height=900)
else:
    components.html(html_doc, height=900, scrolling=True)
