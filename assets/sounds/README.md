# Sounds Directory

All sound effects (firework pops, reveal chimes, roast card flips, trophy fanfare, and secret vault shimmer) are synthesized in real time using the **Web Audio API** in `assets/js/audio.js`.

Benefits:
- Instant loading with zero broken links
- Strictly opt-in via the Sound Toggle button (never autoplays)
- Works completely offline

## Optional Custom Background Track
If you want to add your own celebratory instrumental track, drop an MP3 named `ambient.mp3` into this folder. Keep it lightweight (< 5 MB) for fast mobile loading. `app.py` will automatically detect and wire it to the sound toggle!
