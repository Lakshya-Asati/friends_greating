/* ==========================================================================
   audio.js — Lightweight Web Audio API Romantic Sound Synthesizer
   Zero external audio files, zero autoplay, strictly user-gesture unlocked.
   ========================================================================== */

(function () {
  class NYAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.master = null;
    }

    unlock() {
      this.enabled = true;
      this.ensureContext();
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
      return this.ctx;
    }

    toggle() {
      this.enabled = true;
      this.ensureContext();
      this.chime();
      return true;
    }

    playNote(freq, startOffset, duration, volume = 0.14, type = 'sine') {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.master) return;

      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.master);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    chime() {
      // Soft dreamy major-9th celesta arpeggio
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((n, i) => {
        this.playNote(n, i * 0.085, 1.35, 0.11, 'sine');
        this.playNote(n * 2, i * 0.085 + 0.01, 0.7, 0.028, 'triangle');
      });
    }

    envelopeOpen() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.master) return;

      // Soft paper rustle (filtered noise burst)
      const dur = 0.28;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, ctx.currentTime);
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      noise.start();

      // Warm unfolding chord
      const chord = [392.0, 493.88, 587.33, 783.99];
      chord.forEach((n, i) => this.playNote(n, 0.16 + i * 0.06, 1.6, 0.09, 'sine'));
    }

    tick() {
      this.playNote(880, 0, 0.32, 0.1, 'sine');
      this.playNote(1318.5, 0.02, 0.22, 0.04, 'triangle');
    }

    fireworkBurst(soft = false) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.master) return;

      const now = ctx.currentTime;
      const dur = soft ? 0.38 : 0.62;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.pow(1 - i / sampleCount, 2.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(soft ? 920 : 1280, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(soft ? 0.09 : 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now);

      // Crystalline shimmer bell
      const sparkle = [1046.5, 1318.5, 1567.98, 1975.5];
      const pick = sparkle[Math.floor(Math.random() * sparkle.length)];
      this.playNote(pick, 0.04, 0.9, 0.032, 'sine');
    }

    secretFound() {
      const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      notes.forEach((n, i) => this.playNote(n, i * 0.07, 1.25, 0.1, 'sine'));
    }

    heartbeat() {
      this.playNote(98, 0, 0.24, 0.2, 'sine');
      this.playNote(116.5, 0.19, 0.28, 0.15, 'sine');
      this.playNote(523.25, 0.08, 1.0, 0.055, 'sine');
      this.playNote(659.25, 0.22, 1.15, 0.045, 'sine');
    }

    destroy() {
      if (this.ctx) {
        this.ctx.close().catch(() => {});
        this.ctx = null;
        this.master = null;
      }
    }
  }

  window.NYAudio = NYAudioEngine;
})();
