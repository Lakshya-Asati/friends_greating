/* ==========================================================================
   fireworks.js — High-FPS Fireworks, Heart Bursts & Golden/Pink Confetti
   - Runs ONLY when active/visible (zero wasted CPU off-screen)
   - Click/tap anywhere in the sky to launch a custom firework
   - Includes romantic heart-shaped particle bursts
   ========================================================================== */

(function () {
  const PALETTES = [
    ['#ffe6b8', '#f5c97a', '#fff8f2'],
    ['#ff9ec4', '#f7b7d2', '#ffe0ee'],
    ['#c8b6ff', '#e2d7ff', '#f7b7d2'],
    ['#f3cfa6', '#ff9ec4', '#fff5ec'],
    ['#ffd1dc', '#ffe6b8', '#c8b6ff'],
  ];

  class NYFireworks {
    constructor(canvas, audio) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.audio = audio;
      this.rockets = [];
      this.particles = [];
      this.confetti = [];
      this.hearts = [];
      this.width = 0;
      this.height = 0;
      this.rafId = null;
      this.lastTime = 0;
      this.running = false;
      this.autoLaunch = false;
      this.autoTimer = 0;
      this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.destroyed = false;

      this.handleResize = this.resize.bind(this);
      this.handleVisibility = () => {
        if (document.hidden) {
          this.stopLoop();
        } else if (this.running && !this.destroyed) {
          this.lastTime = performance.now();
          this.loop(this.lastTime);
        }
      };

      this.resize();
      window.addEventListener('resize', this.handleResize, { passive: true });
      document.addEventListener('visibilitychange', this.handleVisibility);
    }

    resize() {
      const rect = this.canvas.parentElement
        ? this.canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(300, rect.width || window.innerWidth);
      this.height = Math.max(400, rect.height || window.innerHeight);
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start(autoLaunch = true) {
      this.running = true;
      this.autoLaunch = autoLaunch && !this.reduced;
      if (!this.rafId && !document.hidden) {
        this.lastTime = performance.now();
        this.loop(this.lastTime);
      }
    }

    pause() {
      this.running = false;
      this.autoLaunch = false;
      this.stopLoop();
    }

    stopLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    grandFinale() {
      this.resize();
      this.start(true);
      this.spawnConfetti(this.reduced ? 28 : 85);
      this.spawnFloatingHearts(this.reduced ? 6 : 16);

      const delays = [0, 260, 520, 880, 1280, 1750];
      delays.forEach((delay, idx) => {
        setTimeout(() => {
          if (this.destroyed) return;
          const x = this.width * (0.16 + Math.random() * 0.68);
          const targetY = this.height * (0.14 + Math.random() * 0.34);
          const forceHeart = idx === 2 || idx === 5;
          this.launchRocket(x, targetY, forceHeart);
        }, delay);
      });
    }

    launchAt(clientX, clientY) {
      this.resize();
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = Math.min(this.height * 0.72, Math.max(this.height * 0.08, clientY - rect.top));
      this.start(this.autoLaunch);
      const isHeart = Math.random() < 0.38;
      this.explode(x, y, isHeart);
      this.spawnFloatingHearts(3, x, y);
    }

    launchRocket(x, targetY, forceHeart = false) {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      this.rockets.push({
        x: x,
        y: this.height + 10,
        vx: (Math.random() - 0.5) * 32,
        vy: -(480 + Math.random() * 140),
        targetY,
        color: palette[0],
        palette,
        heart: forceHeart || Math.random() < 0.24,
        trail: [],
      });
    }

    explode(x, y, isHeart = false, customPalette = null) {
      const palette = customPalette || PALETTES[Math.floor(Math.random() * PALETTES.length)];
      if (this.audio) this.audio.fireworkBurst(this.particles.length > 260);

      if (this.particles.length > 420) {
        this.particles.splice(0, 90);
      }

      if (isHeart) {
        const count = this.reduced ? 28 : 54;
        const scale = 6.2 + Math.random() * 2.4;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          this.particles.push({
            x,
            y,
            vx: hx * scale * (0.94 + Math.random() * 0.12),
            vy: hy * scale * (0.94 + Math.random() * 0.12),
            life: 0,
            maxLife: 1.55 + Math.random() * 0.45,
            size: 2.1 + Math.random() * 1.3,
            color: palette[i % palette.length],
            drag: 0.96,
            gravity: 42,
            glitter: true,
          });
        }
        return;
      }

      const ring = Math.random() < 0.35;
      const count = this.reduced ? 34 : 68;
      for (let i = 0; i < count; i++) {
        const angle = ring ? (Math.PI * 2 * i) / count : Math.random() * Math.PI * 2;
        const speed = ring
          ? (i % 2 === 0 ? 185 : 108) * (0.92 + Math.random() * 0.16)
          : 55 + Math.random() * 210;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.15 + Math.random() * 0.75,
          size: 1.5 + Math.random() * 2.1,
          color: palette[Math.floor(Math.random() * palette.length)],
          drag: 0.962,
          gravity: 88,
          glitter: Math.random() < 0.45,
        });
      }
    }

    spawnConfetti(count) {
      const colors = ['#ffe6b8', '#f5c97a', '#f7b7d2', '#ff9ec4', '#c8b6ff', '#fff6f0'];
      for (let i = 0; i < count; i++) {
        this.confetti.push({
          x: Math.random() * this.width,
          y: -20 - Math.random() * this.height * 0.45,
          vx: (Math.random() - 0.5) * 44,
          vy: 56 + Math.random() * 76,
          w: 5 + Math.random() * 5,
          h: 9 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 6,
          sway: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 0,
          maxLife: 6.5 + Math.random() * 4.5,
        });
      }
    }

    spawnFloatingHearts(count, originX = null, originY = null) {
      const colors = ['#ff9ec4', '#f7b7d2', '#ffe6b8', '#e8b4a0'];
      for (let i = 0; i < count; i++) {
        this.hearts.push({
          x: originX !== null ? originX + (Math.random() - 0.5) * 40 : Math.random() * this.width,
          y: originY !== null ? originY : this.height + 16 + Math.random() * 40,
          vx: (Math.random() - 0.5) * 28,
          vy: -(34 + Math.random() * 44),
          size: 8 + Math.random() * 11,
          alpha: 0.65 + Math.random() * 0.3,
          color: colors[Math.floor(Math.random() * colors.length)],
          phase: Math.random() * Math.PI * 2,
          life: 0,
          maxLife: 5.5 + Math.random() * 3.5,
        });
      }
    }

    drawMiniHeart(ctx, x, y, size) {
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(x, y + s * 0.5);
      ctx.bezierCurveTo(x - s * 1.4, y - s * 0.4, x - s * 0.8, y - s * 1.5, x, y - s * 0.55);
      ctx.bezierCurveTo(x + s * 0.8, y - s * 1.5, x + s * 1.4, y - s * 0.4, x, y + s * 0.5);
      ctx.fill();
    }

    loop(now) {
      if (!this.running || this.destroyed || document.hidden) {
        this.rafId = null;
        return;
      }

      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      if (this.autoLaunch) {
        this.autoTimer -= dt * 1000;
        if (this.autoTimer <= 0) {
          const x = this.width * (0.14 + Math.random() * 0.72);
          const y = this.height * (0.14 + Math.random() * 0.36);
          this.launchRocket(x, y, Math.random() < 0.25);
          if (this.confetti.length < 35 && Math.random() < 0.35) {
            this.spawnConfetti(14);
          }
          if (this.hearts.length < 14 && Math.random() < 0.45) {
            this.spawnFloatingHearts(2);
          }
          this.autoTimer = 1100 + Math.random() * 1150;
        }
      }

      this.updateAndDraw(dt);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    updateAndDraw(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 120 * dt;

        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.fillStyle = '#fff8f2';
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -40) {
          this.explode(r.x, r.y, r.heart, r.palette);
          this.rockets.splice(i, 1);
        }
      }

      // Explosion particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy *= Math.pow(p.drag, dt * 60);
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        let alpha = Math.pow(1 - progress, 1.3);
        if (p.glitter && progress > 0.45) {
          alpha *= Math.sin(p.life * 28) > 0 ? 1 : 0.35;
        }

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      // Confetti ribbons
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += dt;
        if (c.life >= c.maxLife || c.y > this.height + 30) {
          this.confetti.splice(i, 1);
          continue;
        }
        c.sway += dt * 2.2;
        c.rot += c.rotSpeed * dt;
        c.x += (c.vx + Math.sin(c.sway) * 24) * dt;
        c.y += c.vy * dt;

        const fade = c.life > c.maxLife - 1.2 ? (c.maxLife - c.life) / 1.2 : 1;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(Math.cos(c.sway * 1.4), 1);
        ctx.globalAlpha = Math.max(0, fade * 0.85);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Floating glowing hearts
      for (let i = this.hearts.length - 1; i >= 0; i--) {
        const h = this.hearts[i];
        h.life += dt;
        if (h.life >= h.maxLife || h.y < -30) {
          this.hearts.splice(i, 1);
          continue;
        }
        h.phase += dt * 1.8;
        h.x += (h.vx + Math.sin(h.phase) * 14) * dt;
        h.y += h.vy * dt;
        const p = h.life / h.maxLife;
        const alpha = (p < 0.15 ? p / 0.15 : 1 - p) * h.alpha;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = h.color;
        this.drawMiniHeart(ctx, h.x, h.y, h.size);
      }

      ctx.globalAlpha = 1;
    }

    destroy() {
      this.destroyed = true;
      this.pause();
      window.removeEventListener('resize', this.handleResize);
      document.removeEventListener('visibilitychange', this.handleVisibility);
    }
  }

  window.NYFireworks = NYFireworks;
})();
