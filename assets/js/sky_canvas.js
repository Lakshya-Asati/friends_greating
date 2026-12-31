/* ==========================================================================
   sky_canvas.js — Optimized 60 FPS HiDPI Midnight Starfield & Shooting Stars
   - Capped DPR (<= 2) for smooth phone performance
   - Automatic pause when tab is hidden
   - Respects prefers-reduced-motion
   - Full destroy() cleanup
   ========================================================================== */

(function () {
  class NYSkyCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.stars = [];
      this.dust = [];
      this.shootingStars = [];
      this.width = 0;
      this.height = 0;
      this.rafId = null;
      this.lastTime = 0;
      this.nextShoot = 2800;
      this.elapsed = 0;
      this.pointerX = 0;
      this.pointerY = 0;
      this.smoothPX = 0;
      this.smoothPY = 0;
      this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.destroyed = false;

      this.handleResize = this.resize.bind(this);
      this.handlePointer = (e) => {
        if (!this.width || !this.height) return;
        this.pointerX = (e.clientX / this.width - 0.5) * 18;
        this.pointerY = (e.clientY / this.height - 0.5) * 14;
      };
      this.handleVisibility = () => {
        if (document.hidden) {
          this.stop();
        } else if (!this.destroyed && !this.reduced) {
          this.lastTime = performance.now();
          this.loop(this.lastTime);
        }
      };

      this.resize();
      window.addEventListener('resize', this.handleResize, { passive: true });
      window.addEventListener('pointermove', this.handlePointer, { passive: true });
      document.addEventListener('visibilitychange', this.handleVisibility);

      this.renderFrame(0);
      if (!this.reduced) {
        this.lastTime = performance.now();
        this.loop(this.lastTime);
      }
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.seed();
    }

    seed() {
      const area = this.width * this.height;
      const starCount = Math.max(150, Math.min(340, Math.floor(area / 4600)));
      const palette = ['#fff8f2', '#fff8f2', '#f7d5e5', '#d7c9ff', '#ffe8be'];

      this.stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() < 0.14 ? 1.45 + Math.random() * 1.15 : 0.45 + Math.random() * 1.0,
        baseAlpha: 0.28 + Math.random() * 0.68,
        speed: 0.6 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        depth: 0.25 + Math.random() * 0.9,
        color: palette[Math.floor(Math.random() * palette.length)],
      }));

      const dustCount = Math.max(18, Math.min(42, Math.floor(this.width / 34)));
      this.dust = Array.from({ length: dustCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.0 + Math.random() * 2.2,
        vy: 6 + Math.random() * 12,
        vx: (Math.random() - 0.5) * 6,
        alpha: 0.1 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() < 0.55 ? '#f7b7d2' : '#ffe4ba',
      }));
    }

    spawnShootingStar() {
      const fromRight = Math.random() > 0.35;
      const startX = fromRight
        ? this.width * (0.45 + Math.random() * 0.5)
        : this.width * (0.05 + Math.random() * 0.45);
      const startY = this.height * (0.04 + Math.random() * 0.32);
      const speed = 420 + Math.random() * 260;
      const angle = fromRight ? Math.PI * 0.78 : Math.PI * 0.22;

      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.45,
        len: 95 + Math.random() * 75,
      });
    }

    loop(now) {
      if (this.destroyed || document.hidden) return;
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.elapsed += dt * 1000;

      this.nextShoot -= dt * 1000;
      if (this.nextShoot <= 0 && this.shootingStars.length < 2) {
        this.spawnShootingStar();
        this.nextShoot = 4200 + Math.random() * 5400;
      }

      this.renderFrame(dt);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    renderFrame(dt) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Gentle smoothed parallax
      this.smoothPX += (this.pointerX - this.smoothPX) * 0.05;
      this.smoothPY += (this.pointerY - this.smoothPY) * 0.05;

      const t = this.elapsed / 1000;

      // Stars
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const twinkle = this.reduced ? 1 : 0.56 + 0.44 * Math.sin(t * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle;
        const px = s.x + this.smoothPX * s.depth;
        const py = s.y + this.smoothPY * s.depth;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.75) {
          ctx.globalAlpha = alpha * 0.28;
          ctx.beginPath();
          ctx.arc(px, py, s.r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft floating dust particles
      for (let i = 0; i < this.dust.length; i++) {
        const d = this.dust[i];
        if (!this.reduced) {
          d.y -= d.vy * dt;
          d.x += (d.vx + Math.sin(t * 0.7 + d.phase) * 5) * dt;
          if (d.y < -12) {
            d.y = this.height + 12;
            d.x = Math.random() * this.width;
          }
          if (d.x < -12) d.x = this.width + 12;
          if (d.x > this.width + 12) d.x = -12;
        }
        ctx.globalAlpha = d.alpha * (0.7 + 0.3 * Math.sin(t + d.phase));
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shooting stars
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        st.life += dt;
        if (st.life >= st.maxLife) {
          this.shootingStars.splice(i, 1);
          continue;
        }
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        const p = st.life / st.maxLife;
        const alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        const mag = Math.hypot(st.vx, st.vy);
        const tx = st.x - (st.vx / mag) * st.len;
        const ty = st.y - (st.vy / mag) * st.len;

        const grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
        grad.addColorStop(0, `rgba(255, 248, 242, ${alpha})`);
        grad.addColorStop(0.35, `rgba(247, 183, 210, ${alpha * 0.55})`);
        grad.addColorStop(1, 'rgba(200, 182, 255, 0)');

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 250, 244, ${alpha})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    destroy() {
      this.destroyed = true;
      this.stop();
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('pointermove', this.handlePointer);
      document.removeEventListener('visibilitychange', this.handleVisibility);
    }
  }

  window.NYSkyCanvas = NYSkyCanvas;
})();
