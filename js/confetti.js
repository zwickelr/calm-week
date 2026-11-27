// Happy confetti in the brand colors: a little pop from the ticked circle, then a slow,
// fluttering rain over the whole screen (~4 seconds).
const COLORS = ['#dcee6b', '#bcadf4', '#9ef3f5', '#fff35c', '#a996f0', '#ffb5a7', '#ffffff'];
const DURATION = 4.2;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function piece(x, y, vx, vy, delay) {
  return {
    x, y, vx, vy, delay,
    r: rand(0, Math.PI * 2),
    vr: rand(-0.08, 0.08),
    // Paper flutter: a sideways sway and a flip.
    sway: rand(0.6, 1.6),
    phase: rand(0, Math.PI * 2),
    flip: rand(2, 5),
    w: rand(8, 14),
    h: rand(5, 9),
    c: pick(COLORS),
    shape: pick(['rect', 'rect', 'circle', 'star']),
  };
}

function star(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  ctx.closePath();
}

export function confetti(x, y) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const W = innerWidth;
  const H = innerHeight;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const bits = [];
  // The pop from the ticked circle.
  for (let i = 0; i < 40; i++) {
    const a = rand(0, Math.PI * 2);
    const v = rand(3, 8);
    bits.push(piece(x, y, Math.cos(a) * v, Math.sin(a) * v - 4, 0));
  }
  // The rain: spread over the whole width and the top of the screen, each piece fading in.
  for (let i = 0; i < 170; i++) {
    bits.push(piece(rand(0, W), rand(-H * 0.35, H * 0.3), rand(-0.6, 0.6), rand(1, 2.5), rand(0, 1.2)));
  }

  const start = performance.now();
  let last = start;
  const frame = (t) => {
    const age = (t - start) / 1000;
    const dt = Math.min(2, (t - last) / 16.7);
    last = t;
    ctx.clearRect(0, 0, W, H);
    const out = Math.min(1, Math.max(0, (DURATION - age) / 0.9));
    for (const b of bits) {
      if (age < b.delay) continue;
      ctx.globalAlpha = out * Math.min(1, (age - b.delay) / 0.3);
      // Slow fall with air drag, like paper.
      b.vy = Math.min(b.vy + 0.06 * dt, 3.2);
      b.vx *= 0.97;
      b.x += (b.vx + Math.sin(age * b.sway * 3 + b.phase) * 0.9) * dt;
      b.y += b.vy * dt;
      b.r += b.vr * dt;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.r);
      ctx.scale(1, Math.abs(Math.cos(age * b.flip + b.phase)) * 0.8 + 0.2);
      ctx.fillStyle = b.c;
      ctx.strokeStyle = 'rgba(22, 22, 22, 0.12)';
      ctx.lineWidth = 0.8;
      if (b.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, b.h / 1.5, 0, Math.PI * 2);
      } else if (b.shape === 'star') {
        star(ctx, b.w / 1.6);
      } else {
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 2) : ctx.rect(-b.w / 2, -b.h / 2, b.w, b.h);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (age < DURATION) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
