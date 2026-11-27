// A short burst of confetti in the brand colors, from a point on the screen.
const COLORS = ['#dcee6b', '#bcadf4', '#7fded0', '#fff35c', '#a996f0', '#ffffff'];

export function confetti(x, y) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const bits = Array.from({ length: 70 }, () => {
    const a = Math.random() * Math.PI * 2;
    const v = 4 + Math.random() * 7;
    return {
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
      round: Math.random() < 0.35,
    };
  });
  const start = performance.now();
  const frame = (t) => {
    const age = (t - start) / 1000;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 0.7) / 0.6);
    for (const b of bits) {
      b.vy += 0.32;
      b.vx *= 0.985;
      b.x += b.vx;
      b.y += b.vy;
      b.r += b.vr;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.fillStyle = b.c;
      ctx.strokeStyle = 'rgba(22,22,22,0.15)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      if (b.round) ctx.arc(0, 0, b.h / 1.6, 0, Math.PI * 2);
      else ctx.rect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (age < 1.3) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
