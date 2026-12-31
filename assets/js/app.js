/* ==========================================================================
   app.js — Streamlit Components v2 Orchestrator for Tina's New Year Universe
   Idempotent across reruns, cleans up all observers/listeners/canvases cleanly.
   ========================================================================== */

export default function (component) {
  const { data, parentElement, setStateValue } = component;
  const root = parentElement.querySelector('.ny-root');
  if (!root) return;

  // Prevent double-binding if Streamlit re-invokes with updated data on the same DOM
  if (root.dataset.nyBound === 'true') {
    return;
  }
  root.dataset.nyBound = 'true';

  const STORAGE_KEY = 'friends_ny_2027_state_v1';
  const loadSaved = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };
  const savedLocal = loadSaved();
  const initial = (data && data.state) || {};

  const state = {
    entered: Boolean(initial.entered || savedLocal.entered),
    envelopeOpened: Boolean(initial.envelope_opened || savedLocal.envelopeOpened),
    revealSeen: Boolean(initial.reveal_seen || savedLocal.revealSeen),
    letterSeen: Boolean(initial.letter_seen || savedLocal.letterSeen),
    finaleSeen: Boolean(initial.finale_seen || savedLocal.finaleSeen),
    secret1: Boolean(initial.secret_heart_found || savedLocal.secret1),
    secret2: Boolean(initial.secret_button_found || savedLocal.secret2),
    secret3: Boolean(initial.secret_final_found || savedLocal.secret3),
    hugRedeemed: Boolean(savedLocal.hugRedeemed),
    heartTaps: Number(savedLocal.heartTaps || 0),
  };

  const persistLocal = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode
    }
  };

  const syncPython = (key, value) => {
    try {
      if (typeof setStateValue === 'function') {
        setStateValue(key, value);
      }
    } catch {
      // Ignore if disconnected
    }
  };

  // Cleanup registry
  const cleanups = [];
  const on = (el, evt, fn, opts) => {
    if (!el) return;
    el.addEventListener(evt, fn, opts);
    cleanups.push(() => el.removeEventListener(evt, fn, opts));
  };

  // Engines
  const audio = window.NYAudio ? new window.NYAudio() : null;
  const skyCanvas = root.querySelector('.ny-star-canvas');
  const sky = skyCanvas && window.NYSkyCanvas ? new window.NYSkyCanvas(skyCanvas) : null;
  const fwCanvas = root.querySelector('.ny-fireworks-canvas');
  const fireworks = fwCanvas && window.NYFireworks ? new window.NYFireworks(fwCanvas, audio) : null;

  // Core DOM refs
  const burstLayer = root.querySelector('.ny-burst-layer');
  const toastEl = root.querySelector('.ny-toast');
  const warpEl = root.querySelector('.ny-warp-flash');
  const enterBtn = root.querySelector('[data-action="enter"]');
  const soundBtn = root.querySelector('[data-action="toggle-sound"]');
  const progressFill = root.querySelector('.ny-progress-fill');
  const envelopeScene = root.querySelector('.ny-envelope-scene');
  const envelopeEl = root.querySelector('.ny-envelope');
  const replayEnvBtn = root.querySelector('[data-action="replay-envelope"]');
  const goRevealBtn = root.querySelector('[data-action="go-reveal"]');
  const revealScene = root.querySelector('.ny-reveal-scene');
  const countdownEl = root.querySelector('.ny-countdown-overlay');
  const replayFwBtn = root.querySelector('[data-action="replay-fireworks"]');
  const goLetterBtn = root.querySelector('[data-action="go-letter"]');
  const secretHeartBtn = root.querySelector('[data-action="secret-heart"]');
  const secretModal = root.querySelector('#ny-secret-modal');
  const surpriseBtn = root.querySelector('[data-action="toggle-surprise"]');
  const surprisePanel = root.querySelector('.ny-surprise-panel');
  const hugBtn = root.querySelector('[data-action="redeem-hug"]');
  const hugStatus = root.querySelector('.ny-hug-status');
  const finalSecretSlot = root.querySelector('.ny-final-secret-slot');
  const finaleScene = root.querySelector('.ny-finale-scene');
  const finalHeartBtn = root.querySelector('[data-action="final-heart"]');
  const finalWhisper = root.querySelector('.ny-final-whisper');
  const finalCount = root.querySelector('.ny-final-count');
  const replayAllBtn = root.querySelector('[data-action="replay-all"]');
  const secretDots = Array.from(root.querySelectorAll('.ny-secret-dot'));
  const secretCountLabel = root.querySelector('.ny-secret-count-label');

  let toastTimer = null;
  const showToast = (msg, duration = 3200) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), duration);
  };

  // Lightweight CSS particle burst
  const burstParticles = (x, y, count = 14, emojis = ['✨', '🎉', '💜', '💙', '⭐']) => {
    if (!burstLayer) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'ny-burst-particle';
      p.textContent = emojis[i % emojis.length];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 60 + Math.random() * 120;
      p.style.setProperty('--x0', `${x}px`);
      p.style.setProperty('--y0', `${y}px`);
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist - 30}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 110}deg`);
      p.style.setProperty('--dur', `${1.2 + Math.random() * 0.8}s`);
      p.style.fontSize = `${13 + Math.random() * 10}px`;
      frag.appendChild(p);
      setTimeout(() => p.remove(), 2200);
    }
    burstLayer.appendChild(frag);
  };

  // Update secret constellation tracker
  const updateSecretHUD = () => {
    const flags = [state.secret1, state.secret2, state.secret3];
    const total = flags.filter(Boolean).length;
    flags.forEach((found, idx) => {
      if (secretDots[idx]) secretDots[idx].classList.toggle('is-found', found);
    });
    if (secretCountLabel) {
      secretCountLabel.textContent = total === 3 ? '3/3 ✨' : `${total}/3`;
    }
    if (secretHeartBtn) {
      secretHeartBtn.classList.toggle('is-found', state.secret1);
    }
    if (finalSecretSlot && state.secret3) {
      finalSecretSlot.classList.add('is-unlocked');
    }
  };

  const checkUnlockFinalSecret = () => {
    if (state.secret3) return;
    const exploredEnough =
      (state.secret1 && state.secret2) ||
      (state.envelopeOpened && state.letterSeen && state.finaleSeen);
    if (exploredEnough) {
      state.secret3 = true;
      persistLocal();
      syncPython('secret_final_found', true);
      updateSecretHUD();
      if (finalSecretSlot) finalSecretSlot.classList.add('is-unlocked');
      if (audio) audio.secretFound();
      showToast('A hidden final message just unlocked below ✨', 4200);
    }
  };

  // Detect Streamlit's active scroll container gracefully
  const getScroller = () => {
    const candidates = [
      document.querySelector('[data-testid="stAppViewContainer"]'),
      document.querySelector('[data-testid="stMain"]'),
      document.scrollingElement,
      document.documentElement,
    ].filter(Boolean);
    for (const el of candidates) {
      if (el.scrollHeight > el.clientHeight + 20) return el;
    }
    return document.scrollingElement || document.documentElement;
  };

  const scrollToTop = (behavior = 'smooth') => {
    window.scrollTo({ top: 0, behavior });
    const scroller = getScroller();
    if (scroller && typeof scroller.scrollTo === 'function') {
      scroller.scrollTo({ top: 0, behavior });
    }
  };

  // Scroll progress rail
  const updateScrollProgress = () => {
    if (!progressFill) return;
    const scroller = getScroller();
    const scrollTop = Math.max(window.scrollY || 0, scroller ? scroller.scrollTop || 0 : 0);
    const max = Math.max(
      1,
      scroller ? scroller.scrollHeight - (scroller.clientHeight || window.innerHeight) : document.documentElement.scrollHeight - window.innerHeight
    );
    const ratio = Math.min(1, Math.max(0, scrollTop / max));
    progressFill.style.transform = `scaleY(${ratio})`;
  };
  on(window, 'scroll', updateScrollProgress, { passive: true });
  on(document.querySelector('[data-testid="stAppViewContainer"]'), 'scroll', updateScrollProgress, { passive: true });
  on(document.querySelector('[data-testid="stMain"]'), 'scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Keep exact vertical breathing room above the envelope so the full letter
  // never overlaps the heading at any screen size or font scale
  const envelopeStage = root.querySelector('.ny-envelope-stage');
  const envelopeLetter = envelopeEl ? envelopeEl.querySelector('.ny-env-letter') : null;
  const syncEnvelopeSpace = () => {
    if (!envelopeStage || !envelopeLetter || !envelopeEl) return;
    if (envelopeEl.classList.contains('is-open')) {
      const envH = envelopeEl.getBoundingClientRect().height || 260;
      const letterH = envelopeLetter.offsetHeight || 240;
      const liftY = Math.round(envH * 0.9 + 22);
      envelopeLetter.style.transform = `translate3d(0, -${liftY}px, 0) scale(1)`;
      envelopeStage.style.paddingTop = `${Math.ceil(letterH + 48)}px`;
    } else {
      envelopeLetter.style.transform = '';
      envelopeStage.style.paddingTop = '';
    }
  };
  on(window, 'resize', syncEnvelopeSpace, { passive: true });

  // Apply saved state smoothly on load
  if (state.entered) {
    root.classList.remove('ny-locked');
    root.classList.add('ny-unlocked');
  }
  if (state.envelopeOpened && envelopeEl && envelopeScene) {
    envelopeEl.classList.add('is-open');
    envelopeScene.classList.add('has-opened');
    requestAnimationFrame(syncEnvelopeSpace);
  }
  if (state.revealSeen && revealScene) {
    revealScene.classList.add('is-celebrating');
  }
  if (state.secret2 && surprisePanel) {
    surprisePanel.classList.add('is-open');
  }
  if (state.hugRedeemed && hugStatus && data && data.hug_redeemed) {
    hugStatus.textContent = data.hug_redeemed;
  }
  updateSecretHUD();

  // Auto-unlock audio on first user gesture so sound stays on seamlessly
  if (audio) {
    on(document, 'pointerdown', () => audio.unlock(), { passive: true });
    on(document, 'keydown', () => audio.unlock(), { passive: true });
  }

  // Sound indicator (always kept on)
  on(soundBtn, 'click', () => {
    if (!audio) return;
    audio.toggle();
    soundBtn.classList.add('is-on');
    soundBtn.setAttribute('aria-pressed', 'true');
    const label = soundBtn.querySelector('.ny-sound-label');
    if (label) label.textContent = 'Sound On';
    showToast('Sound is always on · gentle chimes enabled ✨', 2200);
  });

  // ACT I: Enter my little universe
  on(enterBtn, 'click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 18, ['✨', '⭐', '💗', '🌙']);
    if (audio) audio.chime();
    if (warpEl) {
      warpEl.classList.remove('is-active');
      void warpEl.offsetWidth;
      warpEl.classList.add('is-active');
    }
    state.entered = true;
    persistLocal();
    syncPython('entered', true);

    setTimeout(() => {
      root.classList.remove('ny-locked');
      root.classList.add('ny-unlocked');
      scrollToTop('instant');
      updateScrollProgress();
    }, 320);
  });

  // ACT II: Interactive Envelope
  const openEnvelope = () => {
    if (!envelopeEl || !envelopeScene || envelopeEl.classList.contains('is-open')) return;
    const seal = envelopeEl.querySelector('.ny-wax-seal');
    const rect = seal ? seal.getBoundingClientRect() : envelopeEl.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 20, ['💗', '✨', '💖', '🌸']);
    if (audio) audio.envelopeOpen();
    envelopeEl.classList.add('is-open');
    envelopeScene.classList.add('has-opened');
    syncEnvelopeSpace();
    if (!state.envelopeOpened) {
      state.envelopeOpened = true;
      persistLocal();
      syncPython('envelope_opened', true);
    }
  };
  on(envelopeEl, 'click', openEnvelope);
  on(envelopeEl, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  on(replayEnvBtn, 'click', (e) => {
    e.stopPropagation();
    if (!envelopeEl || !envelopeScene) return;
    envelopeEl.classList.remove('is-open');
    envelopeScene.classList.remove('has-opened');
    syncEnvelopeSpace();
  });

  // ACT III: New Year 2027 Reveal with swift 3-2-1 pulse
  let countdownBusy = false;
  const triggerRevealSequence = (withCountdown = true) => {
    if (!revealScene || countdownBusy) return;
    if (!withCountdown) {
      revealScene.classList.add('is-celebrating');
      if (fireworks) fireworks.grandFinale();
      return;
    }

    countdownBusy = true;
    const steps = ['3', '2', '1'];
    let idx = 0;
    const runStep = () => {
      if (idx < steps.length && countdownEl) {
        countdownEl.textContent = steps[idx];
        countdownEl.classList.remove('is-active');
        void countdownEl.offsetWidth;
        countdownEl.classList.add('is-active');
        if (audio) audio.tick();
        idx += 1;
        setTimeout(runStep, 660);
      } else {
        if (countdownEl) countdownEl.classList.remove('is-active');
        revealScene.classList.add('is-celebrating');
        if (fireworks) fireworks.grandFinale();
        if (!state.revealSeen) {
          state.revealSeen = true;
          persistLocal();
          syncPython('reveal_seen', true);
        }
        countdownBusy = false;
      }
    };
    runStep();
  };

  on(goRevealBtn, 'click', () => {
    if (revealScene) {
      revealScene.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => triggerRevealSequence(true), 420);
  });

  on(replayFwBtn, 'click', (e) => {
    e.stopPropagation();
    if (fireworks) fireworks.grandFinale();
    const rect = e.currentTarget.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top, 16, ['✨', '🎆', '💛', '💗']);
  });

  on(goLetterBtn, 'click', (e) => {
    e.stopPropagation();
    const letterScene = root.querySelector('.ny-letter-scene');
    if (letterScene) letterScene.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Tap/click anywhere inside the reveal sky to launch a firework
  on(revealScene, 'click', (e) => {
    if (e.target.closest('button')) return;
    if (fireworks && revealScene.classList.contains('is-celebrating')) {
      fireworks.launchAt(e.clientX, e.clientY);
    }
  });

  // Modals helper
  const openModal = (modal) => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  };
  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  if (secretModal) {
    on(secretModal, 'click', (e) => {
      if (e.target === secretModal || e.target.closest('[data-close-modal]')) {
        closeModal(secretModal);
      }
    });
  }

  on(window, 'keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(secretModal);
    }
  });

  // Secret #1: Tiny floating heart
  on(secretHeartBtn, 'click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 18, ['💗', '💖', '✨', '🌸']);
    if (audio) audio.secretFound();
    openModal(secretModal);
    if (!state.secret1) {
      state.secret1 = true;
      persistLocal();
      syncPython('secret_heart_found', true);
      updateSecretHUD();
      showToast('Secret 1 of 3 discovered 💗', 2600);
      setTimeout(checkUnlockFinalSecret, 900);
    }
  });

  // Secret #2: "One more surprise?"
  on(surpriseBtn, 'click', (e) => {
    if (!surprisePanel) return;
    const isOpening = !surprisePanel.classList.contains('is-open');
    surprisePanel.classList.toggle('is-open', isOpening);
    if (isOpening) {
      const rect = e.currentTarget.getBoundingClientRect();
      burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 20, ['✨', '💖', '🌙', '💛']);
      if (audio) audio.secretFound();
      if (!state.secret2) {
        state.secret2 = true;
        persistLocal();
        syncPython('secret_button_found', true);
        updateSecretHUD();
        showToast('Secret 2 of 3 discovered ✨', 2600);
        setTimeout(checkUnlockFinalSecret, 900);
      }
    }
  });

  on(hugBtn, 'click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top, 26, ['🤍', '💗', '💖', '✨', '🥰']);
    if (audio) audio.chime();
    state.hugRedeemed = true;
    persistLocal();
    if (hugStatus && data && data.hug_redeemed) {
      hugStatus.textContent = data.hug_redeemed;
    }
  });

  // Final Interactive Heart
  const whispers = (data && Array.isArray(data.heart_whispers) && data.heart_whispers.length)
    ? data.heart_whispers
    : ['Sent a heartbeat your way.', 'Always you, Tina.'];

  if (state.heartTaps > 0 && finalCount) {
    finalCount.textContent = `${state.heartTaps} ${state.heartTaps === 1 ? 'heartbeat' : 'heartbeats'} sent`;
  }

  on(finalHeartBtn, 'click', (e) => {
    state.heartTaps += 1;
    persistLocal();
    const rect = e.currentTarget.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 22, ['❤️', '💗', '💖', '✨', '🌸']);
    if (audio) audio.heartbeat();
    finalHeartBtn.classList.remove('is-beating');
    void finalHeartBtn.offsetWidth;
    finalHeartBtn.classList.add('is-beating');
    if (finalWhisper) {
      finalWhisper.textContent = whispers[(state.heartTaps - 1) % whispers.length];
    }
    if (finalCount) {
      finalCount.textContent = `${state.heartTaps} ${state.heartTaps === 1 ? 'heartbeat' : 'heartbeats'} sent`;
    }
  });

  // Replay experience from start
  on(replayAllBtn, 'click', () => {
    scrollToTop('smooth');
  });

  // IntersectionObservers for scroll reveals + fireworks lifecycle + exploration tracking
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  root.querySelectorAll('.ny-reveal').forEach((el) => revealObserver.observe(el));
  cleanups.push(() => revealObserver.disconnect());

  // Observe fireworks scene so it runs ONLY while visible
  if (revealScene && fireworks) {
    const fwObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!state.revealSeen) {
              triggerRevealSequence(false);
              state.revealSeen = true;
              persistLocal();
              syncPython('reveal_seen', true);
            } else {
              revealScene.classList.add('is-celebrating');
              fireworks.start(true);
            }
          } else {
            fireworks.pause();
          }
        });
      },
      { threshold: 0.2 }
    );
    fwObserver.observe(revealScene);
    cleanups.push(() => fwObserver.disconnect());
  }

  // Observe Letter & Finale to unlock Secret #3 naturally when Tina explores
  const letterSceneEl = root.querySelector('.ny-letter-scene');
  if (letterSceneEl) {
    const letterObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          state.letterSeen = true;
          persistLocal();
          syncPython('letter_seen', true);
          checkUnlockFinalSecret();
          letterObserver.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    letterObserver.observe(letterSceneEl);
    cleanups.push(() => letterObserver.disconnect());
  }

  if (finaleScene) {
    const finaleObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          state.finaleSeen = true;
          persistLocal();
          syncPython('finale_seen', true);
          checkUnlockFinalSecret();
          finaleObserver.disconnect();
        }
      },
      { threshold: 0.28 }
    );
    finaleObserver.observe(finaleScene);
    cleanups.push(() => finaleObserver.disconnect());
  }

  // Complete unmount cleanup
  return () => {
    clearTimeout(toastTimer);
    cleanups.forEach((fn) => fn());
    if (sky) sky.destroy();
    if (fireworks) fireworks.destroy();
    if (audio) audio.destroy();
    root.dataset.nyBound = 'false';
  };
}
