/* ==========================================================================
   NEW YEAR 2027 — INTERACTIVE EXPERIENCE ENGINE
   Zero-rerun client-side interactivity, GSAP motion & personalisation binder.
   ========================================================================== */
(function () {
  "use strict";

  const configEl = document.getElementById("ny-config");
  const CONFIG = configEl ? JSON.parse(configEl.textContent || "{}") : {};

  if (CONFIG.ambientAudioData && window.NYAudio) {
    window.NYAudio.setAmbientSource(CONFIG.ambientAudioData);
  }

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const FUNNY_QUOTES = (Array.isArray(CONFIG.quotes) && CONFIG.quotes.length > 0)
    ? CONFIG.quotes
    : [
        "Real friends don't judge you for your bad decisions… they take screenshots for future blackmail.",
        "Our friendship is 20% deep life talks, 30% memes, and 50% figuring out what to eat.",
        "Thank you for never asking 'why are you like this?' and instead joining in.",
        "You're the reason I check my phone with a smile and immediately regret it.",
        "If we were on a reality show, the editors would have to cut half our jokes for legal reasons.",
        "Good friends bring you peace. Best friends bring you peace *and* top-tier chaos.",
        "Another year survived without becoming responsible adults. Absolute legend behavior.",
        "We share one single brain cell, and honestly, it's doing its best.",
        "Friendship is silently agreeing never to tell anyone what happened that one night.",
        "May our 2027 bank accounts finally match the audacity of our weekend plans.",
        "I love that we can go days without talking and pick up right where we left off—insulting each other.",
        "You're proof that Wi-Fi and caffeine can technically sustain a friendship forever.",
        "Plot twist of 2026: we somehow stayed sane. Wait… did we?",
        "Here's to the people who turned my 'quick update' into a 2-hour documentary.",
        "10/10 would tolerate your nonsense in the next decade too.",
        "Your notifications are the only ones I don't swipe away immediately. Frame that."
      ];

  const APPRECIATION_ICONS = ["🤪", "💬", "✨", "🚀", "🥂", "🌙", "💫", "❤️"];
  const ROAST_REACTIONS = [
    { key: "dead", label: "💀 Too real" },
    { key: "4k", label: "😭 Caught in 4K" },
    { key: "cap", label: "🧢 Cap" }
  ];

  // Utility helpers
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function copyText(text, successMsg = "Copied to clipboard ✨") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(successMsg);
    } catch {
      showToast("Copy unavailable — grab it from the Customize menu");
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  // ------------------------------------------------------------------
  // 1. HYDRATE DYNAMIC CONTENT (safe textContent binding)
  // ------------------------------------------------------------------
  function hydrateContent() {
    const friendName = CONFIG.friendName || "You Legends";
    const senderName = CONFIG.senderName || "Your Friend";
    const personalGreeting = CONFIG.personalGreeting || "";

    if ($("opening-for")) $("opening-for").textContent = `Prepared for ${friendName} • From ${senderName}`;
    if ($("hero-recipient")) $("hero-recipient").textContent = `For ${friendName} ✨`;
    if ($("hero-greeting")) {
      if (personalGreeting.trim()) {
        $("hero-greeting").textContent = personalGreeting;
        $("hero-greeting").style.display = "block";
      } else {
        $("hero-greeting").style.display = "none";
      }
    }

    // Appreciation cards
    const appGrid = $("appreciation-grid");
    if (appGrid) {
      appGrid.innerHTML = "";
      const messages = Array.isArray(CONFIG.appreciation) ? CONFIG.appreciation : [];
      messages.forEach((msg, i) => {
        const card = el("article", "glass-card reveal-item");
        const top = el("div", "card-top-row");
        top.appendChild(el("span", "card-icon-badge", APPRECIATION_ICONS[i % APPRECIATION_ICONS.length]));
        top.appendChild(el("span", "card-index", String(i + 1).padStart(2, "0")));
        card.appendChild(top);
        card.appendChild(el("p", "card-quote", msg));
        card.appendChild(el("div", "card-foot-line"));

        // Interactive cursor spotlight glow
        card.addEventListener("pointermove", (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
          card.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
        });
        appGrid.appendChild(card);
      });
    }

    // Core Memories
    const memWrap = $("memories-wrap");
    const memList = $("memories-list");
    const memories = Array.isArray(CONFIG.memories) ? CONFIG.memories.filter((m) => String(m).trim()) : [];
    if (memWrap && memList) {
      if (memories.length) {
        memWrap.style.display = "block";
        memList.innerHTML = "";
        memories.forEach((m) => {
          memList.appendChild(el("span", "memory-chip", m));
        });
      } else {
        memWrap.style.display = "none";
      }
    }

    // Roast Cards (3D Flip)
    const roastGrid = $("roast-grid");
    if (roastGrid) {
      roastGrid.innerHTML = "";
      const roasts = Array.isArray(CONFIG.roasts) ? CONFIG.roasts : [];
      roasts.forEach((roastText, i) => {
        const card = el("div", "roast-card reveal-item");
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-label", `Reveal roast ${i + 1}`);

        const inner = el("div", "roast-inner");

        // Front face
        const front = el("div", "roast-face roast-front");
        front.appendChild(el("span", "roast-stamp", `CLASSIFIED #${String(i + 1).padStart(2, "0")}`));
        front.appendChild(el("div", "roast-lock-emoji", "🔥"));
        front.appendChild(el("div", "roast-front-cta", "Tap to unseal the truth"));

        // Back face
        const back = el("div", "roast-face roast-back");
        const bTop = el("div", "roast-back-top");
        bTop.appendChild(el("span", "", `ROAST ${String(i + 1).padStart(2, "0")}`));
        const spice = "🌶️".repeat(Math.min(3, (i % 3) + 1));
        bTop.appendChild(el("span", "", spice));
        back.appendChild(bTop);
        back.appendChild(el("p", "roast-text", roastText));

        const reactRow = el("div", "roast-reactions");
        ROAST_REACTIONS.forEach((r) => {
          const btn = el("button", "react-btn", r.label);
          btn.type = "button";
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            btn.classList.toggle("reacted");
            if (window.NYAudio) window.NYAudio.playPop();
            if (window.NYCanvas) {
              const rect = btn.getBoundingClientRect();
              window.NYCanvas.celebrateConfetti(14, rect.left + rect.width / 2, rect.top);
            }
            showToast(r.key === "cap" ? "Nice try, zero cap detected 🧢" : "Facts were spoken 💀");
          });
          reactRow.appendChild(btn);
        });
        back.appendChild(reactRow);

        inner.appendChild(front);
        inner.appendChild(back);
        card.appendChild(inner);

        const toggleFlip = () => {
          const nowFlipped = card.classList.toggle("flipped");
          if (window.NYAudio) window.NYAudio.playFlip();
          if (nowFlipped && window.NYCanvas) {
            const rect = card.getBoundingClientRect();
            window.NYCanvas.celebrateConfetti(12, rect.left + rect.width / 2, rect.top + rect.height / 2);
          }
          updateRoastCounter();
        };

        card.addEventListener("click", toggleFlip);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleFlip();
          }
        });
        roastGrid.appendChild(card);
      });
      updateRoastCounter();
    }

    // Awards Ceremony Grid
    const awardsGrid = $("awards-grid");
    if (awardsGrid) {
      awardsGrid.innerHTML = "";
      const awards = Array.isArray(CONFIG.awards) ? CONFIG.awards : [];
      awards.forEach((aw, i) => {
        const card = el("div", "award-card reveal-item");
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute("aria-label", `Reveal award winner for ${aw.title}`);

        card.appendChild(el("div", "award-spotlight"));
        card.appendChild(el("div", "trophy-ring", aw.emoji || "🏆"));
        card.appendChild(el("div", "award-cat", `AWARD ${String(i + 1).padStart(2, "0")} • 2027`));
        card.appendChild(el("h3", "award-title", aw.title || "Legend Award"));

        const slot = el("div", "award-winner-slot");
        slot.appendChild(el("div", "winner-placeholder", "✨ Tap to unveil winner"));

        const winBox = el("div", "winner-revealed");
        winBox.appendChild(el("span", "winner-badge", "AND THE WINNER IS..."));
        winBox.appendChild(el("span", "winner-name", aw.winner || friendName));
        if (aw.note) winBox.appendChild(el("span", "winner-note", aw.note));
        slot.appendChild(winBox);
        card.appendChild(slot);

        const revealAward = () => {
          const already = card.classList.contains("revealed");
          card.classList.toggle("revealed");
          if (!already) {
            if (window.NYAudio) window.NYAudio.playTrophy();
            if (window.NYCanvas) {
              const rect = card.getBoundingClientRect();
              window.NYCanvas.celebrateConfetti(26, rect.left + rect.width / 2, rect.top + 40);
            }
          } else if (window.NYAudio) {
            window.NYAudio.playFlip();
          }
          updateAwardCounter();
        };

        card.addEventListener("click", revealAward);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            revealAward();
          }
        });
        awardsGrid.appendChild(card);
      });
      updateAwardCounter();
    }

    // Secret Envelope Message
    if ($("secret-note-text")) {
      $("secret-note-text").textContent =
        CONFIG.secretNote ||
        "Plot twist: behind every single roast on this page is someone who genuinely appreciates you more than they ever say out loud. Thank you for making 2026 lighter, louder, and unforgettable. Here's to us in 2027! ❤️";
    }

    // Final Custom Note & Signature
    if ($("finale-custom-note")) {
      const note = (CONFIG.finalNote || "").trim();
      if (note) {
        $("finale-custom-note").textContent = note;
        $("finale-custom-note").style.display = "block";
      } else {
        $("finale-custom-note").style.display = "none";
      }
    }
    if ($("finale-signature")) {
      $("finale-signature").textContent = `— Always cheering for you, ${senderName}`;
    }
  }

  function updateRoastCounter() {
    const cards = document.querySelectorAll(".roast-card");
    const flipped = document.querySelectorAll(".roast-card.flipped").length;
    if ($("roast-counter")) {
      $("roast-counter").textContent = `${flipped} / ${cards.length} Roasts Exposed`;
    }
  }

  function updateAwardCounter() {
    const cards = document.querySelectorAll(".award-card");
    const revealed = document.querySelectorAll(".award-card.revealed").length;
    if ($("award-counter")) {
      $("award-counter").textContent = `${revealed} / ${cards.length} Trophies Presented`;
    }
  }

  // ------------------------------------------------------------------
  // 2. OPENING ORBITAL COUNTDOWN & PORTAL TRANSITION
  // ------------------------------------------------------------------
  function runOpeningTeaser() {
    const numEl = $("orbital-num");
    const lblEl = $("orbital-label");
    if (!numEl || !lblEl) return;
    if (reducedMotion) {
      numEl.textContent = "27";
      lblEl.textContent = "READY";
      return;
    }
    const seq = [
      { n: "03", l: "STAND BY" },
      { n: "02", l: "LOCKING IN" },
      { n: "01", l: "IGNITION" },
      { n: "27", l: "READY" }
    ];
    let idx = 0;
    const tick = () => {
      numEl.textContent = seq[idx].n;
      lblEl.textContent = seq[idx].l;
      if (window.gsap) {
        window.gsap.fromTo(numEl, { scale: 1.45, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.7)" });
      }
      idx++;
      if (idx < seq.length) setTimeout(tick, 950);
    };
    tick();
  }

  function enterMainExperience() {
    const opening = $("opening");
    const main = $("main-experience");
    const flash = $("portal-flash");
    const brand = $("hud-brand");
    const sideNav = $("side-nav");

    if (window.NYAudio) window.NYAudio.playReveal();

    // Cinematic radial shockwave
    if (flash && window.gsap && !reducedMotion) {
      window.gsap.timeline()
        .to(flash, { opacity: 0.85, scale: 1.15, duration: 0.32, ease: "power2.out" })
        .to(flash, { opacity: 0, scale: 1.38, duration: 0.85, ease: "power3.out" });
    } else if (flash && !reducedMotion) {
      flash.style.transition = "opacity 0.55s ease, transform 0.65s ease";
      flash.style.opacity = "0.75";
      flash.style.transform = "scale(1.15)";
      setTimeout(() => {
        flash.style.opacity = "0";
        flash.style.transform = "scale(1.3)";
      }, 280);
    }

    if (opening) opening.classList.add("dismissed");
    if (main) main.classList.add("active");
    if (brand) brand.classList.add("visible");
    if (sideNav) sideNav.classList.add("visible");

    window.scrollTo({ top: 0, behavior: "instant" });

    if (window.NYCanvas) {
      window.NYCanvas.setAmbientRate(0.022);
      setTimeout(() => window.NYCanvas.pulseWarp(), 140);
      setTimeout(() => window.NYCanvas.burstFinale(7), 900);
    }

    // Stagger hero elements with GSAP
    if (window.gsap && !reducedMotion) {
      window.gsap.from("#hero .hero-stagger", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.25,
        clearProps: "transform"
      });
    }
  }

  function replayOpening() {
    const opening = $("opening");
    const brand = $("hud-brand");
    const sideNav = $("side-nav");
    if (opening) opening.classList.remove("dismissed");
    if (brand) brand.classList.remove("visible");
    if (sideNav) sideNav.classList.remove("visible");
    window.scrollTo({ top: 0, behavior: "instant" });
    runOpeningTeaser();
  }

  // ------------------------------------------------------------------
  // 3. LIVE COUNTDOWN TO 2027 (switches to celebration at midnight!)
  // ------------------------------------------------------------------
  function startLiveCountdown() {
    const cdText = $("cd-text");
    if (!cdText) return;
    const target = new Date("2027-01-01T00:00:00").getTime();

    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        cdText.textContent = "IT'S 2027 • HAPPY NEW YEAR!";
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const pad = (n) => String(n).padStart(2, "0");
      cdText.textContent = d > 0
        ? `2027 IN ${d}D ${pad(h)}H ${pad(m)}M ${pad(s)}S`
        : `2027 IN ${pad(h)}:${pad(m)}:${pad(s)}`;
    };
    update();
    setInterval(update, 1000);
  }

  // ------------------------------------------------------------------
  // 4. SCROLL REVEALS & SPY NAV
  // ------------------------------------------------------------------
  function setupScrollEffects() {
    const items = document.querySelectorAll(".reveal-item");

    if (window.gsap && window.ScrollTrigger && !reducedMotion) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      items.forEach((node) => {
        node.classList.add("is-visible");
        window.gsap.from(node, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: node,
            start: "top 88%",
            once: true
          }
        });
      });
    } else if ("IntersectionObserver" in window && !reducedMotion) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12 });
      items.forEach((n) => io.observe(n));
    } else {
      items.forEach((n) => n.classList.add("is-visible"));
    }

    // Active section dot tracking
    const sections = ["hero", "appreciation", "roasts", "awards", "surprises", "finale"];
    const dots = document.querySelectorAll(".nav-dot");
    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const id = en.target.id;
            dots.forEach((d) => d.classList.toggle("active", d.dataset.target === id));
          }
        });
      }, { threshold: 0.35 });
      sections.forEach((id) => {
        const sec = $(id);
        if (sec) spy.observe(sec);
      });
    }
    dots.forEach((d) => {
      d.addEventListener("click", () => {
        const sec = $(d.dataset.target);
        if (sec) sec.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ------------------------------------------------------------------
  // 5. MODALS & SURPRISES
  // ------------------------------------------------------------------
  function openModal(emoji, eyebrow, title, body) {
    const backdrop = $("surprise-modal");
    if (!backdrop) return;
    $("modal-emoji").textContent = emoji;
    $("modal-eyebrow").textContent = eyebrow;
    $("modal-title").textContent = title;
    $("modal-body").textContent = body;
    backdrop.classList.add("open");
    if (window.NYAudio) window.NYAudio.playSecret();
    if (window.NYCanvas) window.NYCanvas.burstFinale(5);
  }

  function closeModal() {
    const backdrop = $("surprise-modal");
    if (backdrop) backdrop.classList.remove("open");
  }

  let lastQuoteIdx = -1;
  function nextFunnyQuote() {
    const qBox = $("quote-text");
    if (!qBox) return;
    let idx = Math.floor(Math.random() * FUNNY_QUOTES.length);
    if (FUNNY_QUOTES.length > 1 && idx === lastQuoteIdx) {
      idx = (idx + 1) % FUNNY_QUOTES.length;
    }
    lastQuoteIdx = idx;
    qBox.classList.add("swap");
    if (window.NYAudio) window.NYAudio.playQuote();
    setTimeout(() => {
      qBox.textContent = `"${FUNNY_QUOTES[idx]}"`;
      qBox.classList.remove("swap");
    }, 200);
  }

  // ------------------------------------------------------------------
  // 6. WIRE CONTROLS & EASTER EGGS
  // ------------------------------------------------------------------
  function bindEvents() {
    // Opening CTA
    if ($("enter-btn")) $("enter-btn").addEventListener("click", enterMainExperience);

    // Sound button (always kept on)
    const soundBtn = $("sound-toggle");
    if (soundBtn) {
      soundBtn.classList.add("sound-on");
      soundBtn.setAttribute("aria-pressed", "true");
      soundBtn.addEventListener("click", () => {
        if (window.NYAudio) window.NYAudio.toggle();
        soundBtn.classList.add("sound-on");
        soundBtn.setAttribute("aria-pressed", "true");
        const lbl = $("sound-label");
        if (lbl) lbl.textContent = "Sound On";
        showToast("Sound is always on 🔊");
      });
    }

    // Quick Firework HUD button & Hero / Finale buttons
    ["hud-fireworks", "hero-fireworks-btn", "finale-fireworks-btn", "surprise-fireworks-btn"].forEach((id) => {
      const btn = $(id);
      if (btn) {
        btn.addEventListener("click", () => {
          if (window.NYCanvas) window.NYCanvas.burstFinale(id === "surprise-fireworks-btn" ? 12 : 8);
          showToast(id === "surprise-fireworks-btn" ? "GRAND FINALE LAUNCHED! 🎆🔥" : "Fireworks launched! ✨");
        });
      }
    });

    // Top-left brand scroll top
    if ($("hud-brand")) {
      $("hud-brand").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    // Scroll cue
    if ($("scroll-down-btn")) {
      $("scroll-down-btn").addEventListener("click", () => {
        if ($("appreciation")) $("appreciation").scrollIntoView({ behavior: "smooth" });
      });
    }

    // Roasts Reveal All / Reset
    if ($("reveal-all-roasts")) {
      $("reveal-all-roasts").addEventListener("click", () => {
        const cards = document.querySelectorAll(".roast-card");
        const allOpen = Array.from(cards).every((c) => c.classList.contains("flipped"));
        cards.forEach((c, idx) => {
          setTimeout(() => {
            c.classList.toggle("flipped", !allOpen);
            updateRoastCounter();
          }, idx * 75);
        });
        if (window.NYAudio) window.NYAudio.playFlip();
        if (!allOpen && window.NYCanvas) window.NYCanvas.celebrateConfetti(48);
        $("reveal-all-roasts").textContent = allOpen ? "Reveal All 🔥" : "Hide All Roasts";
      });
    }

    // Awards Unveil All
    if ($("reveal-all-awards")) {
      $("reveal-all-awards").addEventListener("click", () => {
        const cards = document.querySelectorAll(".award-card");
        const allOpen = Array.from(cards).every((c) => c.classList.contains("revealed"));
        cards.forEach((c, idx) => {
          setTimeout(() => {
            c.classList.toggle("revealed", !allOpen);
            updateAwardCounter();
          }, idx * 140);
        });
        if (!allOpen) {
          if (window.NYAudio) window.NYAudio.playTrophy();
          if (window.NYCanvas) window.NYCanvas.burstFinale(6);
        }
        $("reveal-all-awards").textContent = allOpen ? "Unveil All Winners 🏆" : "Reset Ceremony";
      });
    }

    // Mysterious DO NOT PRESS Button
    const mysteryBtn = $("mystery-btn");
    if (mysteryBtn) {
      let pressCount = 0;
      mysteryBtn.addEventListener("click", () => {
        pressCount++;
        mysteryBtn.classList.remove("shake");
        void mysteryBtn.offsetWidth;
        mysteryBtn.classList.add("shake");
        if (window.NYAudio) window.NYAudio.playPop();

        const msg = CONFIG.mysteryMessage ||
          "Okay, I knew you had zero impulse control and would press it immediately 😂 Here's the truth: you're genuinely one of the coolest, funniest humans I know. Don't tell anyone I said that.";

        setTimeout(() => {
          openModal(
            pressCount > 1 ? "🚨" : "🤭",
            pressCount > 1 ? "SERIAL BUTTON PRESSER DETECTED" : "YOU ACTUALLY PRESSED IT",
            pressCount > 1 ? "Still can't resist, huh?" : "Busted — and rewarded! ✨",
            msg
          );
        }, 280);
      });
    }

    // Funny Quote Generator
    if ($("next-quote-btn")) $("next-quote-btn").addEventListener("click", nextFunnyQuote);
    if ($("copy-quote-btn")) {
      $("copy-quote-btn").addEventListener("click", () => {
        const text = $("quote-text") ? $("quote-text").textContent : "";
        if (text) copyText(text, "Quote copied! Send it to the group chat 😂");
      });
    }

    // Secret Wax-Seal Envelope
    const env = $("secret-envelope");
    if (env) {
      const unlockEnv = () => {
        const opening = !env.classList.contains("unlocked");
        env.classList.toggle("unlocked");
        if (opening) {
          if (window.NYAudio) window.NYAudio.playSecret();
          if (window.NYCanvas) {
            const rect = env.getBoundingClientRect();
            window.NYCanvas.celebrateConfetti(42, rect.left + rect.width / 2, rect.top);
          }
          showToast("Secret appreciation unlocked 💛");
        }
      };
      env.addEventListener("click", unlockEnv);
      env.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          unlockEnv();
        }
      });
    }

    // Hidden Easter Egg Star Icon (HUD + Footer)
    ["easter-egg-hud", "easter-egg-footer"].forEach((id) => {
      const btn = $(id);
      if (btn) {
        btn.addEventListener("click", () => {
          const msg = CONFIG.easterEggMessage ||
            "WHOA! You actually found the hidden star! ✨ Since you pay attention to details: may your 2027 be packed with main-character energy, ridiculous luck, late-night laughs, and zero Wi-Fi drops.";
          openModal("🌌", "SECRET CONSTELLATION FOUND", "VIP Easter Egg Unlocked!", msg);
        });
      }
    });

    // Modal closing
    if ($("modal-close-x")) $("modal-close-x").addEventListener("click", closeModal);
    if ($("modal-ok-btn")) $("modal-ok-btn").addEventListener("click", closeModal);
    if ($("surprise-modal")) {
      $("surprise-modal").addEventListener("click", (e) => {
        if (e.target.id === "surprise-modal") closeModal();
      });
    }

    // Finale Replay & Share
    if ($("replay-opening-btn")) $("replay-opening-btn").addEventListener("click", replayOpening);
    if ($("share-btn")) {
      $("share-btn").addEventListener("click", () => {
        const shareUrl = CONFIG.shareUrl || window.location.href;
        copyText(shareUrl, "Shareable link copied! Drop it in the chat 🚀");
      });
    }

    // Keyboard Easter Egg: type "2027" anywhere for a mega fireworks barrage!
    let keyBuffer = "";
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
      if (e.key && e.key.length === 1) {
        keyBuffer = (keyBuffer + e.key).slice(-4);
        if (keyBuffer === "2027") {
          keyBuffer = "";
          if (window.NYCanvas) window.NYCanvas.burstFinale(14);
          openModal("🎆", "SECRET CODE: 2027", "MEGA CELEBRATION ACTIVATED!", "You typed 2027 and unlocked the secret sky show! Wishing you the absolute wildest, happiest year ahead! ❤️");
        }
      }
    });
  }

  // Boot everything cleanly
  hydrateContent();
  nextFunnyQuote();
  startLiveCountdown();
  runOpeningTeaser();
  bindEvents();
  setupScrollEffects();
})();
