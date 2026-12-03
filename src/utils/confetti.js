/**
 * Lightweight, accessible celebration burst when all Lean goals are completed.
 * Automatically disabled when user prefers reduced motion, and cancels prior loops.
 */
let activeRafId = null;

export function launchCelebration(canvas) {
  if (!canvas || typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  if (activeRafId !== null) {
    cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }

  canvas.hidden = false;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.hidden = true;
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#22D3EE', '#34D399', '#FBBF24', '#38BDF8', '#10B981'];
  const particles = Array.from({ length: 42 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
    const speed = 3 + Math.random() * 6;
    return {
      x: w * 0.5,
      y: h * 0.36,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.5,
      size: 4 + Math.random() * 4,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.25,
    };
  });

  const start = performance.now();
  const duration = 950;

  function tick(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);
    if (elapsed > duration) {
      activeRafId = null;
      canvas.hidden = true;
      return;
    }

    const fade = 1 - elapsed / duration;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.rot += p.vrot;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }
    activeRafId = requestAnimationFrame(tick);
  }

  activeRafId = requestAnimationFrame(tick);
}
