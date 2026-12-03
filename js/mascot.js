import { h } from './dom.js';
import { ART } from './mascot-art.js';

// The app's chameleon, drawn from her own SVG and recolored to the brand. Colors come from
// CSS variables, so she changes color like a real chameleon (with a fade). The eyes are alive:
// they look around on their own and follow a finger on the screen; she blinks and breathes.
// Chameleon({ size, color, live }) makes one anywhere. Her default is green.

export const SKINS = {
  green: { skin: '#7fd162', stripe: '#dcee6b', light: '#c6f08f', shade: '#3e8f45' },
  teal: { skin: '#3fd3c3', stripe: '#a996f0', light: '#9ef3f5', shade: '#1d8f86' },
  lilac: { skin: '#a996f0', stripe: '#dcee6b', light: '#d6cdf8', shade: '#5e4bb8' },
  peach: { skin: '#ffb5a7', stripe: '#a996f0', light: '#ffe1da', shade: '#c96d5d' },
  pink: { skin: '#f597c4', stripe: '#a996f0', light: '#fdd4e8', shade: '#b8507f' },
};
export const SKIN_ORDER = Object.keys(SKINS);

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids.flat(Infinity));
  return el;
};

// Where the two eyes are in the drawing, and how far each pupil may travel.
const EYES = {
  near: { cx: 1375, cy: 535, reach: 48 },
  far: { cx: 1898, cy: 560, reach: 26 },
};
// The lids are the eye shapes themselves, painted in skin and folded open/closed.
const NEAR_LID = ART.find(([, , d]) => d.startsWith('M1368.82 302.473'))[2];
const FAR_LID = ART.find(([, , d]) => d.startsWith('M1812.19 514.302c-1.35'))[2];
// The white area inside the tail's curl, between tail and legs: cut out so the page shows through.
const HOLE = 'M1181.78 1135.66';

let uidN = 0;

function drawing() {
  const n = ++uidN;
  const edge = `cham-edge-${n}`;
  const cut = `cham-cut-${n}`;
  let hole = null;
  const kids = [];
  let group = null;
  for (const [role, part, d] of ART) {
    if (d.startsWith(HOLE)) {
      hole = d;
      continue;
    }
    const path = s('path', { d, class: `c-${role}` });
    if (part) {
      if (!group || group.dataset.part !== part) {
        group = s('g', { class: `cham-pupil ${part}` });
        group.dataset.part = part;
        kids.push(group);
      }
      group.append(path);
      // Each eye gets its lid right after its pupil.
      if (part === 'near' && role === 'glint') kids.push(s('path', { d: NEAR_LID, class: 'c-skin cham-lid near' }));
      if (part === 'far' && role === 'glint') kids.push(s('path', { d: FAR_LID, class: 'c-skin cham-lid far' }));
    } else {
      group = null;
      kids.push(path);
    }
  }
  return s(
    'svg',
    { viewBox: '-70 -70 2188 2188', class: 'cham-svg', 'aria-hidden': 'true' },
    s(
      'defs',
      {},
      s(
        'filter',
        { id: edge, x: '-5%', y: '-5%', width: '110%', height: '110%' },
        s('feMorphology', { in: 'SourceAlpha', operator: 'dilate', radius: 34, result: 'grow' }),
        s('feFlood', { 'flood-color': '#ffffff' }),
        s('feComposite', { in2: 'grow', operator: 'in', result: 'edge' }),
        s('feMerge', {}, s('feMergeNode', { in: 'edge' }), s('feMergeNode', { in: 'SourceGraphic' })),
      ),
      s('mask', { id: cut, maskUnits: 'userSpaceOnUse', x: -70, y: -70, width: 2188, height: 2188 }, s('rect', { x: -70, y: -70, width: 2188, height: 2188, fill: '#fff' }), s('path', { d: hole, fill: '#000' })),
    ),
    // The cut is applied after the sticker edge, so no white rim is left inside the curl.
    s('g', { mask: `url(#${cut})` }, s('g', { filter: `url(#${edge})` }, s('g', { class: 'cham-body' }, kids))),
  );
}

export function Chameleon({ size = 72, color = 'green', label = 'זיקית', live = false } = {}) {
  const el = h('div', { class: 'cham', role: 'img', 'aria-label': label, style: { width: `${size}px`, height: `${size}px` } }, drawing());
  setSkin(el, color);
  if (live) bringToLife(el);
  return el;
}

// A skin made from any color (a list card's), so she can blend into what's behind her.
export function skinFrom(rgb) {
  const m = String(rgb).match(/\d+(\.\d+)?/g);
  if (!m) return null;
  let [r, g, b] = m.slice(0, 3).map((x) => Number(x) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d < 0.06) return null; // white or gray: no color to take
  const s = d / (1 - Math.abs(2 * l - 1));
  let hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + 360) % 360;
  const hsl = (H, S, L) => `hsl(${Math.round(H)} ${Math.round(Math.min(1, S) * 100)}% ${Math.round(Math.max(0, Math.min(1, L)) * 100)}%)`;
  const S = Math.max(s, 0.6);
  // Stripes in a brand color that stands out from the skin: lilac on green/yellow skins, lime on the rest.
  const stripe = hue > 40 && hue < 170 ? '#a996f0' : '#dcee6b';
  return { skin: hsl(hue, S, 0.62), stripe, light: hsl(hue, S, 0.82), shade: hsl(hue, S, 0.36) };
}

export function setSkinColors(el, colors, name = 'camo') {
  el.dataset.skin = name;
  for (const [k, v] of Object.entries(colors)) el.style.setProperty(`--cham-${k}`, v);
}

export function setSkin(el, color) {
  const c = SKINS[color] ?? SKINS.green;
  el.dataset.skin = color in SKINS ? color : 'green';
  for (const [k, v] of Object.entries(c)) el.style.setProperty(`--cham-${k}`, v);
}

// Eyes that look around, follow a finger, and come back to rest.
function bringToLife(el) {
  const pupils = { near: el.querySelector('.cham-pupil.near'), far: el.querySelector('.cham-pupil.far') };
  const svg = el.querySelector('svg');
  let target = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let pointerAt = -1e9;
  let nextIdle = 0;

  const toEye = (clientX, clientY) => {
    const r = svg.getBoundingClientRect();
    const k = r.width / 2188;
    const dx = clientX - (r.left + (EYES.near.cx + 70) * k);
    const dy = clientY - (r.top + (EYES.near.cy + 70) * k);
    const len = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, len / 120);
    return { x: (dx / len) * pull, y: (dy / len) * pull };
  };
  const follow = (e) => {
    target = toEye(e.clientX, e.clientY);
    pointerAt = performance.now();
  };
  window.addEventListener('pointerdown', follow, { passive: true });
  window.addEventListener('pointermove', follow, { passive: true });

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const frame = (t) => {
    if (!el.isConnected) return;
    // Nobody touching for a while: glance somewhere new now and then.
    if (t - pointerAt > 2500 && t > nextIdle) {
      const a = Math.random() * Math.PI * 2;
      const m = Math.random() < 0.3 ? 0 : 0.5 + Math.random() * 0.5;
      target = { x: Math.cos(a) * m, y: Math.sin(a) * m * 0.7 };
      nextIdle = t + 1200 + Math.random() * 2200;
    }
    look.x += (target.x - look.x) * 0.18;
    look.y += (target.y - look.y) * 0.18;
    for (const [part, g] of Object.entries(pupils)) {
      if (g) g.setAttribute('transform', `translate(${(look.x * EYES[part].reach).toFixed(1)} ${(look.y * EYES[part].reach).toFixed(1)})`);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// For now she lives as a small overlay in the bottom corner: she takes on each tab's color,
// and a tap makes her change to the next one.
let overlay = null;
let picked = null;

export function mountMascot(root) {
  overlay = Chameleon({ size: 76, live: true });
  const btn = h('button', { class: 'cham-overlay', 'aria-label': 'הזיקית: לגעת בשביל רעיון', onclick: () => {
    if (btn.classList.contains('sleeping')) return;
    nextSkin();
    hop();
  } }, overlay);
  overlay.addEventListener('animationend', (e) => e.animationName === 'cham-hop' && overlay.classList.remove('hop'));
  root.append(btn);
}

export const overlayEl = () => overlay;

export function nextSkin() {
  if (!overlay) return;
  const at = SKIN_ORDER.indexOf(overlay.dataset.skin);
  const next = SKIN_ORDER[(at < 0 ? 0 : at + 1) % SKIN_ORDER.length];
  picked = next;
  setSkin(overlay, next);
}

export function hop() {
  if (!overlay) return;
  overlay.classList.remove('hop');
  void overlay.offsetWidth;
  overlay.classList.add('hop');
}

// The tab's own color, which she goes back to over plain background.
let base = 'green';
export function mascotFollow(color) {
  base = color;
  if (!overlay) return;
  picked = null;
  if (overlay.dataset.skin !== color) setSkin(overlay, color);
}

export function backToBase() {
  if (overlay && overlay.dataset.skin !== base) setSkin(overlay, base);
}

export const mascotColor = () => picked ?? overlay?.dataset.skin;
