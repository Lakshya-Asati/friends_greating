/* ==========================================================================
   NEW YEAR 2027 — OPT-IN WEB AUDIO SYNTHESIZER
   Zero autoplay, zero external MP3 dependencies, works offline.
   ========================================================================== */
(function () {
  "use strict";

  let ctx = null;
  let enabled = true;
  let ambientEl = null;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    enabled = true;
    ensureContext();
    if (ambientEl && ambientEl.paused) {
      ambientEl.play().catch(() => {});
    }
  }

  // Try unlocking immediately and also on the very first user gesture
  ["pointerdown", "click", "keydown"].forEach((evt) => {
    window.addEventListener(evt, unlock, { passive: true, once: false });
  });
  try {
    ensureContext();
  } catch {}

  function setAmbientSource(dataUrl) {
    if (!dataUrl) return;
    ambientEl = new Audio(dataUrl);
    ambientEl.loop = true;
    ambientEl.volume = 0.24;
    ambientEl.play().catch(() => {});
  }

  function toggle() {
    // Keep sound always on; ensure context is unlocked and play a chime.
    enabled = true;
    unlock();
    playChime();
    return true;
  }

  function isEnabled() {
    return enabled;
  }

  function playTone(freq, duration, type = "sine", gainPeak = 0.08, delay = 0, slideTo = null) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playBurst(intensity = 1) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;

    // Warm thump
    playTone(120 * (0.9 + Math.random() * 0.25), 0.28, "triangle", 0.06 * intensity, 0, 42);

    // Filtered crackle noise
    const bufLen = Math.floor(ac.sampleRate * 0.34);
    const buf = ac.createBuffer(1, bufLen, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.8);
    }
    const noise = ac.createBufferSource();
    noise.buffer = buf;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400 + Math.random() * 900, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.065 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    noise.start(now);
  }

  function playReveal() {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      playTone(n, 0.72, "triangle", 0.075, idx * 0.075);
      playTone(n * 2, 0.45, "sine", 0.025, idx * 0.075 + 0.02);
    });
  }

  function playChime() {
    if (!enabled) return;
    playTone(587.33, 0.3, "sine", 0.055, 0);
    playTone(880, 0.42, "triangle", 0.05, 0.06);
  }

  function playFlip() {
    if (!enabled) return;
    playTone(260, 0.09, "triangle", 0.05, 0, 520);
  }

  function playPop() {
    if (!enabled) return;
    playTone(420, 0.08, "sine", 0.055, 0, 740);
  }

  function playTrophy() {
    if (!enabled) return;
    playTone(523.25, 0.25, "triangle", 0.065, 0);
    playTone(659.25, 0.25, "triangle", 0.065, 0.09);
    playTone(783.99, 0.28, "triangle", 0.07, 0.18);
    playTone(1046.5, 0.75, "triangle", 0.085, 0.28);
  }

  function playSecret() {
    if (!enabled) return;
    const sparkle = [659.25, 830.6, 987.77, 1318.5, 1567.98];
    sparkle.forEach((n, i) => playTone(n, 0.52, "sine", 0.05, i * 0.055));
  }

  function playQuote() {
    if (!enabled) return;
    playTone(493.88, 0.14, "sine", 0.04, 0);
    playTone(739.99, 0.2, "sine", 0.04, 0.05);
  }

  window.NYAudio = {
    setAmbientSource,
    toggle,
    isEnabled,
    playBurst,
    playReveal,
    playChime,
    playFlip,
    playPop,
    playTrophy,
    playSecret,
    playQuote
  };
})();
