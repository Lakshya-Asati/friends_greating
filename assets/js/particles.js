/* ==========================================================================
   NEW YEAR 2027 — OPTIMIZED 60 FPS CANVAS PARTICLE ENGINE
   Twinkling stars, shooting stars, golden embers, fireworks & 3D confetti.
   ========================================================================== */
(function () {
  "use strict";

  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => window.innerWidth < 700;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let shootingStars = [];
  let embers = [];
  let rockets = [];
  let sparks = [];
  let confetti = [];
  let rings = [];
  let pointerX = 0.5;
  let pointerY = 0.5;
  let ambientRate = 0.012;
  let rafId = null;
  let lastTime = 0;
  let warpBoost = 0;

  const PALETTES = [
    ["#fef08a", "#fbbf24", "#f59e0b", "#fffbeb"],
    ["#f472b6", "#ec4899", "#fde68a", "#c084fc"],
    ["#38bdf8", "#60a5fa", "#a855f7", "#fef08a"],
    ["#c084fc", "#8b5cf6", "#f43f8e", "#e0f2fe"],
    ["#fde047", "#fb923c", "#f472b6", "#ffffff"]
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initBackdrop();
  }

  function initBackdrop() {
    const starCount = isMobile() ? 85 : 155;
    stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(0.55, 2.05),
        alpha: rand(0.25, 0.95),
        speed: rand(0.6, 2.2),
        phase: rand(0, Math.PI * 2),
        depth: rand(0.2, 1),
        tint: Math.random() > 0.78 ? "#fde68a" : Math.random() > 0.75 ? "#c4b5fd" : "#f8fafc"
      });
    }

    const emberCount = isMobile() ? 14 : 26;
    embers = [];
    for (let i = 0; i < emberCount; i++) {
      embers.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(1.1, 2.8),
        vx: rand(-0.22, 0.22),
        vy: rand(-0.52, -0.18),
        alpha: rand(0.18, 0.62),
        phase: rand(0, Math.PI * 2)
      });
    }
  }

  function spawnShootingStar() {
    if (reducedMotion || shootingStars.length > 2) return;
    shootingStars.push({
      x: rand(width * 0.08, width * 0.85),
      y: rand(0, height * 0.35),
      vx: rand(7, 11),
      vy: rand(3.2, 5.8),
      len: rand(75, 140),
      life: 1
    });
  }

  function explode(x, y, paletteIdx = null, scale = 1) {
    const palette = PALETTES[paletteIdx !== null ? paletteIdx % PALETTES.length : Math.floor(Math.random() * PALETTES.length)];
    const maxSparks = isMobile() ? 300 : 520;
    const baseCount = isMobile() ? 34 : 58;
    const count = Math.min(Math.round(baseCount * scale), Math.max(16, maxSparks - sparks.length));

    rings.push({
      x,
      y,
      r: 4,
      maxR: rand(56, 98) * scale,
      alpha: 0.75,
      color: palette[0]
    });

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
      const speed = rand(1.6, 5.8) * scale;
      const color = palette[Math.floor(Math.random() * palette.length)];
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        prevX: x,
        prevY: y,
        alpha: 1,
        decay: rand(0.011, 0.022),
        size: rand(1.4, 3.1) * (scale > 1.1 ? 1.1 : 1),
        color,
        gravity: rand(0.045, 0.075),
        drag: rand(0.955, 0.978),
        glitter: Math.random() > 0.65
      });
    }

    if (window.NYAudio) window.NYAudio.playBurst(Math.min(scale, 1.25));
  }

  function launchRocket(targetX, targetY, instant = false) {
    if (instant) {
      explode(targetX, targetY, null, rand(0.95, 1.22));
      return;
    }
    const startX = targetX + rand(-55, 55);
    const startY = height + 10;
    const paletteIdx = Math.floor(Math.random() * PALETTES.length);
    const distY = Math.max(120, startY - targetY);
    const vy = -Math.sqrt(2 * 0.14 * distY) - rand(0.4, 1.4);
    const frames = Math.max(24, Math.abs(vy / 0.14));
    const vx = (targetX - startX) / frames;
    rockets.push({
      x: startX,
      y: startY,
      vx,
      vy,
      targetY,
      paletteIdx,
      color: PALETTES[paletteIdx][0],
      trail: []
    });
  }

  function launchAt(x, y) {
    explode(x, y, null, rand(0.9, 1.2));
  }

  function burstFinale(waves = 8) {
    for (let i = 0; i < waves; i++) {
      setTimeout(() => {
        const tx = rand(width * 0.14, width * 0.86);
        const ty = rand(height * 0.12, height * 0.48);
        launchRocket(tx, ty, i % 3 === 0);
      }, i * 240);
    }
    celebrateConfetti(isMobile() ? 55 : 105);
  }

  function celebrateConfetti(count = 70, originX = null, originY = null) {
    if (reducedMotion) return;
    const cap = isMobile() ? 140 : 240;
    const n = Math.min(count, Math.max(0, cap - confetti.length));
    const colors = ["#fde047", "#fbbf24", "#ec4899", "#a855f7", "#38bdf8", "#fffbeb"];
    for (let i = 0; i < n; i++) {
      const hasOrigin = originX !== null && originY !== null;
      confetti.push({
        x: hasOrigin ? originX + rand(-24, 24) : rand(width * 0.08, width * 0.92),
        y: hasOrigin ? originY : rand(-40, -8),
        vx: hasOrigin ? rand(-5.2, 5.2) : rand(-2.2, 2.2),
        vy: hasOrigin ? rand(-7.8, -2.5) : rand(1.8, 4.6),
        w: rand(5, 10),
        h: rand(3, 6),
        rot: rand(0, Math.PI * 2),
        rotSpeed: rand(-0.18, 0.18),
        wobble: rand(0, Math.PI * 2),
        alpha: 1,
        life: rand(140, 250),
        color: colors[i % colors.length]
      });
    }
  }

  function pulseWarp() {
    warpBoost = 1;
    burstFinale(isMobile() ? 6 : 10);
  }

  function setAmbientRate(rate) {
    ambientRate = rate;
  }

  function step(ts) {
    const dt = lastTime ? Math.min((ts - lastTime) / 16.67, 2.2) : 1;
    lastTime = ts;

    ctx.clearRect(0, 0, width, height);

    const scrollRatio = window.scrollY / Math.max(1, height);
    const px = (pointerX - 0.5) * 18;
    const py = (pointerY - 0.5) * 14;

    if (warpBoost > 0.01) warpBoost *= 0.94;
    else warpBoost = 0;

    // 1. Twinkling Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = reducedMotion ? s.alpha : s.alpha * (0.55 + 0.45 * Math.sin(ts * 0.0014 * s.speed + s.phase));
      const sx = ((s.x - px * s.depth) % width + width) % width;
      const sy = ((s.y - py * s.depth - scrollRatio * 28 * s.depth) % height + height) % height;

      ctx.globalAlpha = twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      if (warpBoost > 0.12) {
        const stretch = warpBoost * 18 * s.depth;
        ctx.roundRect(sx - s.r, sy - s.r - stretch * 0.5, s.r * 2, s.r * 2 + stretch, s.r);
      } else {
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // 2. Shooting Stars
    if (!reducedMotion && Math.random() < 0.0065 * dt) spawnShootingStar();
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.life -= 0.018 * dt;
      if (st.life <= 0 || st.x > width + 160 || st.y > height + 160) {
        shootingStars.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * 0.48);
      grad.addColorStop(0, `rgba(255, 251, 235, ${st.life})`);
      grad.addColorStop(1, "rgba(255, 251, 235, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.len, st.y - st.len * 0.48);
      ctx.stroke();
    }

    // 3. Drifting Golden Embers
    if (!reducedMotion) {
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.x += (e.vx + Math.sin(ts * 0.001 + e.phase) * 0.14) * dt;
        e.y += e.vy * dt;
        if (e.y < -10) {
          e.y = height + 10;
          e.x = Math.random() * width;
        }
        ctx.globalAlpha = e.alpha * (0.65 + 0.35 * Math.sin(ts * 0.002 + e.phase));
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Ambient Fireworks
    if (!reducedMotion && Math.random() < ambientRate * dt && rockets.length < 3) {
      launchRocket(rand(width * 0.12, width * 0.88), rand(height * 0.12, height * 0.46), false);
    }

    // 5. Active Rockets
    ctx.globalAlpha = 1;
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 0.14 * dt;

      for (let t = 0; t < r.trail.length; t++) {
        const p = r.trail[t];
        const a = (t + 1) / r.trail.length;
        ctx.globalAlpha = a * 0.8;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8 * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (r.vy >= 0 || r.y <= r.targetY) {
        explode(r.x, r.y, r.paletteIdx, rand(0.88, 1.18));
        rockets.splice(i, 1);
      }
    }

    // 6. Burst Shockwave Rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * 0.12 * dt;
      rg.alpha -= 0.032 * dt;
      if (rg.alpha <= 0.01) {
        rings.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = rg.alpha * 0.42;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. Sparks (additive-feel crisp trails)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.prevX = sp.x;
      sp.prevY = sp.y;
      sp.vx *= Math.pow(sp.drag, dt);
      sp.vy = sp.vy * Math.pow(sp.drag, dt) + sp.gravity * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.alpha -= sp.decay * dt;

      if (sp.alpha <= 0.01) {
        sparks.splice(i, 1);
        continue;
      }

      const flicker = sp.glitter && Math.random() > 0.6 ? 0.35 : 1;
      ctx.globalAlpha = sp.alpha * flicker;
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = sp.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sp.prevX, sp.prevY);
      ctx.lineTo(sp.x, sp.y);
      ctx.stroke();
    }

    // 8. Confetti Ribbons
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.wobble += 0.08 * dt;
      c.x += (c.vx + Math.sin(c.wobble) * 0.85) * dt;
      c.y += c.vy * dt;
      c.vy += 0.11 * dt;
      c.vx *= 0.99;
      c.rot += c.rotSpeed * dt;
      c.life -= dt;
      if (c.life <= 0 || c.y > height + 30) {
        confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life / 45);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(1, Math.cos(c.rot * 2));
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(step);
  }

  // Click / Tap anywhere on canvas sky to ignite fireworks
  canvas.addEventListener("pointerdown", (e) => {
    launchAt(e.clientX, e.clientY);
  });

  window.addEventListener("pointermove", (e) => {
    pointerX = e.clientX / Math.max(1, width);
    pointerY = e.clientY / Math.max(1, height);
  }, { passive: true });

  window.addEventListener("resize", resize);

  resize();
  rafId = requestAnimationFrame(step);

  window.NYCanvas = {
    launchAt,
    burstFinale,
    celebrateConfetti,
    pulseWarp,
    setAmbientRate,
    destroy: () => { if (rafId) cancelAnimationFrame(rafId); }
  };
})();
