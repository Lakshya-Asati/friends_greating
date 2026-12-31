# New Year 2027 — Interactive Friendship Experience 🎆

A cinematic, interactive **New Year 2027** greeting website built with **Python, Streamlit, HTML, CSS, JavaScript, GSAP, and Canvas 2D**.

Designed to run full-screen on both desktop and mobile (Android & iPhone) with **zero autoplay audio**, **60 FPS GPU-composited animations**, **reduced-motion accessibility**, and **one-link personalization** for every friend.

---

## ✨ Features

1. **Cinematic Opening Experience** — Animated starry night sky, orbital countdown ring, glowing `"WAIT... BEFORE YOU SCROLL 👀"` intro, and radial portal burst transition via `"LET'S GOOO 🚀"`.
2. **Epic New Year 2027 Reveal** — High-DPI Canvas fireworks (tap anywhere in the sky to ignite!), tumbling golden confetti, liquid gold `2027` display typography, and a real-time countdown to Jan 1, 2027 (automatically switches to celebration mode at midnight!).
3. **Friendship Appreciation** — Glassmorphic bento cards with interactive cursor spotlight glow + customizable 2026 core memory chips.
4. **The Roast Section 😂** — 3D flip classified dossier cards with spice ratings, reaction pills (`💀 Too real`, `😭 Caught in 4K`, `🧢 Cap`) with micro-confetti bursts, and a Reveal All / Reset toggle.
5. **Interactive Friendship Awards Ceremony** — Animated trophy medallions, spotlight beam reveals, editable award titles, and assignable friend winners.
6. **Secret Surprises** —
   - Mysterious `"DO NOT PRESS ⚠️"` button with shake + surprise modal
   - Random funny friendship quote generator (no consecutive repeats + copy button)
   - `"Grand Finale 🎆"` multi-wave fireworks barrage
   - Locked wax-seal secret appreciation envelope
   - Hidden twinkling constellation star Easter egg (`✦` in the HUD and footer)
   - Secret keyboard code: type `2027` anywhere for a mega fireworks show!
7. **Emotional Final Message** — Cinematic closing letter with custom personal note & signature, Replay Fireworks, Replay Intro, and Copy Share Link.
8. **Built-In Personalization Studio** — Click the sleek **Customize** pill (bottom-left) to open the dark-themed sidebar editor, load presets (*Squad*, *Best Friend*, *Chaotic Roommate*), edit every message/roast/award/secret, export/import JSON, and generate shareable `?data=...` links!
9. **Synthesized Web Audio SFX** — Opt-in Sound Toggle (off by default, zero autoplay, works completely offline).

---

## 📁 Project Structure

```text
new_year_friends/
├── app.py                  # Streamlit shell, Personalization Studio & link encoder
├── requirements.txt        # Python dependencies
├── README.md
└── assets/
    ├── css/
    │   └── styles.css      # Midnight glassmorphism design system & responsive layout
    ├── js/
    │   ├── audio.js        # Opt-in Web Audio API synthesizer
    │   ├── particles.js    # 60 FPS Canvas stars, embers, fireworks & confetti
    │   └── app.js          # Interactive logic, GSAP motion & safe DOM binding
    ├── images/
    │   ├── icon_2027.png   # Custom app favicon
    │   └── star_crest.svg  # Decorative SVG crest
    └── sounds/
        └── README.md       # Info for optional custom ambient.mp3
```

---

## 🚀 Quick Start

```bash
cd new_year_friends
pip install -r requirements.txt
streamlit run app.py
```

Open the URL printed in your terminal (usually `http://localhost:8501`).

---

## 🔗 Sharing Personalized Links

### Option 1: Built-in Customizer (Full Personalization)
1. Click **Customize** in the bottom-left corner of the app.
2. Edit friend's name, greeting, memories, roasts, awards, and secret notes.
3. Click **🚀 Apply & Generate Share Link**.
4. Copy the generated `?data=...` link and send it to your friend!

### Option 2: Instant Short Links
You can also pass simple query parameters directly:
```text
http://localhost:8501/?to=Alex&from=Lakshya
http://localhost:8501/?to=Sarah&from=Sam&msg=Best%20partner%20in%20chaos!
```

### Option 3: Custom Background Music (Optional)
Drop a lightweight MP3 named `ambient.mp3` (< 5 MB) inside `assets/sounds/`. It automatically attaches to the opt-in **Sound Toggle**.

---

## 🌐 Deploying Free for Friends

1. Push `new_year_friends/` to a GitHub repository.
2. Deploy on **Streamlit Community Cloud** with `app.py` as the entry point.
3. In the **Customize** sidebar, paste your deployed URL into **App Base URL** to generate shareable links for your entire friend group!
