import { h } from './dom.js';

// The app's chameleon: small, round and friendly. One drawing whose colors come from
// CSS variables, so it can change color like a real chameleon (and fade between them).
// Reusable anywhere: Chameleon({ size, color }) returns an element.

export const SKINS = {
  teal: { skin: '#3fd3c3', dark: '#1d9f92', belly: '#b6f1e9' },
  lime: { skin: '#c9e44a', dark: '#8fae1c', belly: '#ecf6b3' },
  lilac: { skin: '#a996f0', dark: '#7360c9', belly: '#e1d9fb' },
  peach: { skin: '#f6b77f', dark: '#d07f3c', belly: '#fbe2c9' },
  pink: { skin: '#f59cc6', dark: '#cf5f93', belly: '#fcd9ea' },
};
export const SKIN_ORDER = Object.keys(SKINS);

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
};

const TAIL = 'M40 74 C24 76 14 90 22 100 C30 110 46 104 45 93 C44 85 33 86 34 94';

function drawing() {
  return s(
    'svg',
    { viewBox: '8 14 106 98', class: 'cham-svg', 'aria-hidden': 'true' },
    // White sticker edge, then a darker outline, then the body: the cute sticker look.
    s('g', { class: 'cham-edge' }, s('path', { d: TAIL, 'stroke-width': 20 }), s('ellipse', { cx: 60, cy: 70, rx: 30, ry: 22 }), s('circle', { cx: 85, cy: 52, r: 25 })),
    s('path', { d: TAIL, class: 'cham-tail-line', 'stroke-width': 13 }),
    s('path', { d: TAIL, class: 'cham-tail', 'stroke-width': 9 }),
    // Legs
    s('g', { class: 'cham-legs' }, s('rect', { x: 45, y: 78, width: 10, height: 16, rx: 5 }), s('rect', { x: 68, y: 78, width: 10, height: 16, rx: 5 })),
    s('g', { class: 'cham-toes' }, s('circle', { cx: 47, cy: 93, r: 3.2 }), s('circle', { cx: 53, cy: 93, r: 3.2 }), s('circle', { cx: 70, cy: 93, r: 3.2 }), s('circle', { cx: 76, cy: 93, r: 3.2 })),
    // Body and belly
    s('ellipse', { cx: 60, cy: 70, rx: 27, ry: 19, class: 'cham-skin' }),
    s('path', { d: 'M38 76 C48 88 72 88 84 76 C72 82 50 82 38 76 Z', class: 'cham-belly' }),
    // Back spots
    s('g', { class: 'cham-spots' }, s('circle', { cx: 50, cy: 59, r: 4 }), s('circle', { cx: 61, cy: 55, r: 4.5 }), s('circle', { cx: 72, cy: 59, r: 3.5 })),
    // Head with a little rounded crest
    s('path', { d: 'M70 40 C72 26 86 22 92 30 C84 30 78 34 76 40 Z', class: 'cham-crest' }),
    s('circle', { cx: 85, cy: 52, r: 22, class: 'cham-skin' }),
    s('ellipse', { cx: 96, cy: 63, rx: 5, ry: 3.2, class: 'cham-cheek' }),
    s('path', { d: 'M86 66 C92 71 100 69 104 63', class: 'cham-smile' }),
    s('circle', { cx: 102, cy: 50, r: 1.4, class: 'cham-nostril' }),
    // The big turret eye
    s('circle', { cx: 86, cy: 47, r: 13, class: 'cham-skin cham-eye-turret' }),
    s('g', { class: 'cham-eye' }, s('circle', { cx: 87, cy: 47, r: 9, class: 'cham-eye-white' }), s('circle', { cx: 89, cy: 47, r: 5, class: 'cham-pupil' }), s('circle', { cx: 91, cy: 45, r: 1.7, class: 'cham-glint' })),
    s('path', { d: 'M78 46 C80 38 94 38 96 46 Z', class: 'cham-lid cham-skin' }),
  );
}

export function Chameleon({ size = 72, color = 'teal', label = 'זיקית' } = {}) {
  const el = h('div', { class: 'cham', role: 'img', 'aria-label': label, style: { width: `${size}px`, height: `${size}px` } }, drawing());
  setSkin(el, color);
  return el;
}

export function setSkin(el, color) {
  const c = SKINS[color] ?? SKINS.teal;
  el.dataset.skin = color;
  el.style.setProperty('--cham-skin', c.skin);
  el.style.setProperty('--cham-dark', c.dark);
  el.style.setProperty('--cham-belly', c.belly);
}

// For now it lives as a small overlay above the "+": it takes on each tab's color,
// and a tap makes it change to the next one.
let overlay = null;
let picked = null;

export function mountMascot(root) {
  overlay = Chameleon({ size: 70 });
  const btn = h('button', { class: 'cham-overlay', 'aria-label': 'הזיקית: לגעת כדי שתחליף צבע', onclick: () => {
    const next = SKIN_ORDER[(SKIN_ORDER.indexOf(overlay.dataset.skin) + 1) % SKIN_ORDER.length];
    picked = next;
    setSkin(overlay, next);
    overlay.classList.remove('hop');
    void overlay.offsetWidth;
    overlay.classList.add('hop');
  } }, overlay);
  overlay.addEventListener('animationend', (e) => e.animationName === 'cham-hop' && overlay.classList.remove('hop'));
  root.append(btn);
}

export function mascotFollow(color) {
  if (!overlay) return;
  picked = null;
  if (overlay.dataset.skin !== color) setSkin(overlay, color);
}

export const mascotColor = () => picked ?? overlay?.dataset.skin;
