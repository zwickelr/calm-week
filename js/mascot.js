import { h } from './dom.js';

// The app's chameleon, in a sticker style. One drawing whose colors come from
// CSS variables, so it can change color like a real chameleon (and fade between them).
// Reusable anywhere: Chameleon({ size, color }) returns an element.

export const SKINS = {
  teal: { skin: '#3fd3c3', stripe: '#8f7ee6', belly: '#c4f4ee', accent: '#dcee6b' },
  lime: { skin: '#b9dd3e', stripe: '#3fb8c9', belly: '#ecf7bd', accent: '#bcadf4' },
  lilac: { skin: '#a893f3', stripe: '#3fd3c3', belly: '#e6dffd', accent: '#dcee6b' },
  peach: { skin: '#f7b27c', stripe: '#ef7fae', belly: '#fde3cd', accent: '#3fd3c3' },
  pink: { skin: '#f597c4', stripe: '#8f7ee6', belly: '#fddcec', accent: '#dcee6b' },
};
export const SKIN_ORDER = Object.keys(SKINS);

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids.flat(Infinity));
  return el;
};

let uidN = 0;

const TAIL = 'M88 140 C60 146 36 160 38 180 C40 197 66 199 75 186 C82 175 73 164 62 168 C54 171 57 181 64 180';
const BODY = 'M78 146 C64 116 84 82 118 79 C147 76 166 96 161 121 C158 141 138 153 112 153 C98 153 86 152 78 146 Z';
const HEAD = 'M131 98 C125 70 145 50 170 52 C193 54 205 72 201 92 C197 109 179 115 158 113 C145 112 135 107 131 98 Z';

// A sticker-style chameleon: dark outline, striped back and tail, big googly eyes, curled tail.
function drawing() {
  const n = ++uidN;
  const edge = `cham-edge-${n}`;
  const clip = `cham-clip-${n}`;
  const line = { stroke: 'var(--cham-line)', 'stroke-width': 4.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const leg = (x1, y1, x2, y2, fx) => [
    s('path', { d: `M${x1} ${y1} L${x2} ${y2}`, fill: 'none', stroke: 'var(--cham-line)', 'stroke-width': 17, 'stroke-linecap': 'round' }),
    s('path', { d: `M${x1} ${y1} L${x2} ${y2}`, fill: 'none', stroke: 'var(--cham-skin)', 'stroke-width': 8.5, 'stroke-linecap': 'round', class: 'cham-fill' }),
    s('ellipse', { cx: fx, cy: y2 + 2, rx: 9, ry: 5.5, fill: 'var(--cham-skin)', ...line, class: 'cham-fill' }),
  ];
  return s(
    'svg',
    { viewBox: '22 22 200 180', class: 'cham-svg', 'aria-hidden': 'true' },
    s(
      'defs',
      {},
      s(
        'filter',
        { id: edge, x: '-10%', y: '-10%', width: '120%', height: '120%' },
        s('feMorphology', { in: 'SourceAlpha', operator: 'dilate', radius: 5, result: 'grow' }),
        s('feFlood', { 'flood-color': '#ffffff' }),
        s('feComposite', { in2: 'grow', operator: 'in', result: 'edge' }),
        s('feMerge', {}, s('feMergeNode', { in: 'edge' }), s('feMergeNode', { in: 'SourceGraphic' })),
      ),
      s('clipPath', { id: clip }, s('path', { d: BODY })),
    ),
    s(
      'g',
      { filter: `url(#${edge})` },
      // Little sparkle
      s('path', { d: 'M44 66 L48 78 L60 82 L48 86 L44 98 L40 86 L28 82 L40 78 Z', fill: 'var(--cham-accent)', ...line, 'stroke-width': 3.5, class: 'cham-fill cham-spark' }),
      // Tail: outline, skin, then stripes painted as dashes
      s('path', { d: TAIL, fill: 'none', stroke: 'var(--cham-line)', 'stroke-width': 27, 'stroke-linecap': 'round' }),
      s('path', { d: TAIL, fill: 'none', stroke: 'var(--cham-skin)', 'stroke-width': 18, 'stroke-linecap': 'round', class: 'cham-fill' }),
      s('path', { d: TAIL, fill: 'none', stroke: 'var(--cham-stripe)', 'stroke-width': 18, 'stroke-dasharray': '7 15', 'stroke-dashoffset': 4, class: 'cham-fill' }),
      leg(96, 146, 92, 174, 90),
      // Body with stripes and a lighter belly
      s('path', { d: BODY, fill: 'var(--cham-skin)', class: 'cham-fill' }),
      s(
        'g',
        { 'clip-path': `url(#${clip})` },
        s('path', { d: 'M80 150 C100 160 140 158 162 132 L170 170 L70 170 Z', fill: 'var(--cham-belly)', class: 'cham-fill' }),
        ['M104 74 C97 98 97 122 104 152', 'M125 72 C118 98 118 124 125 156', 'M146 80 C139 104 139 126 145 150'].map((d) =>
          s('path', { d, fill: 'none', stroke: 'var(--cham-stripe)', 'stroke-width': 9, 'stroke-linecap': 'round', class: 'cham-fill' }),
        ),
      ),
      s('path', { d: BODY, fill: 'none', ...line }),
      leg(138, 146, 142, 174, 144),
      // Head (a little big, for cute): crest and far eye peek out behind it
      s(
        'g',
        { transform: 'translate(160 86) scale(1.2) translate(-160 -86)' },
      s('path', { d: 'M138 72 C139 50 158 40 174 50 L162 62 Z', fill: 'var(--cham-skin)', ...line, class: 'cham-fill' }),
      s('g', { class: 'cham-eye far' }, s('circle', { cx: 189, cy: 57, r: 14, fill: 'var(--cham-skin)', ...line, class: 'cham-fill' }), s('circle', { cx: 190, cy: 56, r: 9.5, fill: '#fff' }), s('circle', { cx: 192, cy: 56, r: 5, fill: '#1b1b1b', class: 'cham-pupil' })),
      s('path', { d: HEAD, fill: 'var(--cham-skin)', ...line, class: 'cham-fill' }),
      s('ellipse', { cx: 186, cy: 99, rx: 7, ry: 4.5, fill: '#ff8fb1', opacity: 0.6 }),
      s('path', { d: 'M158 96 C170 106 188 104 199 93', fill: 'none', ...line, 'stroke-width': 4 }),
      s('circle', { cx: 199, cy: 80, r: 2, fill: 'var(--cham-line)' }),
      // The big near eye
      s('circle', { cx: 163, cy: 70, r: 21, fill: 'var(--cham-skin)', ...line, class: 'cham-fill' }),
      s('g', { class: 'cham-eye' }, s('circle', { cx: 164, cy: 69, r: 15.5, fill: '#fff' }), s('circle', { cx: 168, cy: 69, r: 8, fill: '#1b1b1b', class: 'cham-pupil' }), s('circle', { cx: 171, cy: 65, r: 2.8, fill: '#fff' })),
      s('path', { d: 'M142 70 A21 21 0 0 1 184 70 Z', fill: 'var(--cham-skin)', ...line, class: 'cham-lid cham-fill' }),
      ),
    ),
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
  el.style.setProperty('--cham-stripe', c.stripe);
  el.style.setProperty('--cham-belly', c.belly);
  el.style.setProperty('--cham-accent', c.accent);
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
