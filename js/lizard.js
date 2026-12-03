import { h } from './dom.js';
import { getState } from './store.js';
import { todayStr } from './dates.js';
import { hop, nextSkin, overlayEl, skinFrom, setSkinColors, backToBase } from './mascot.js';

// What the chameleon says and does: a bubble with one thing from her lists when the app opens
// (just the item, no other words), cheering when something is ticked, blending into the list behind her (or the one being
// typed in), and sleep at night.
// Warm and light, never guilt.

let bubble = null;
let hideTimer = null;
let lastHello = 0;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const isNight = () => {
  const hr = new Date().getHours();
  return hr >= 23 || hr < 6;
};

export function say(text, ms = 5000) {
  if (!bubble) return;
  bubble.textContent = text;
  bubble.hidden = false;
  // Always just above her head (measured on the screen), so the bubble never covers her.
  const btn = overlayEl()?.closest('.cham-overlay');
  if (btn) {
    const r = btn.getBoundingClientRect();
    bubble.style.bottom = `${Math.round(window.innerHeight - r.top + 16)}px`;
  }
  bubble.classList.remove('show');
  void bubble.offsetWidth;
  bubble.classList.add('show');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    bubble.classList.remove('show');
    setTimeout(() => (bubble.hidden = true), 250);
  }, ms);
}

const open = (pred) => getState().items.filter((t) => !t.done && pred(t));

// What she brings up: just the thing itself (a due/urgent to-do, else a fun to-do, else an idea).
function nudge() {
  const today = todayStr();
  const due = open((t) => t.kind === 'task' && ((t.due && t.due <= today) || t.priority === 'urgent'));
  const fun = open((t) => t.list === 'fun');
  const ideas = open((t) => t.kind === 'idea' || t.kind === 'dream');
  const pool = due.length ? due : fun.length ? fun : ideas;
  return pool.length ? pick(pool).title : null;
}


// Something was ticked: a happy hop and a flash of a new color (no words).
export function celebrate() {
  if (isNight()) return;
  hop();
  nextSkin();
}

// Take on a color (a list card's background). Over plain background, back to the tab's color.
let typingUntil = 0;
export { blendIn };

export function camo(color, typing = false) {
  const el = overlayEl();
  if (!el) return;
  if (typing) typingUntil = Date.now() + 4000;
  const colors = skinFrom(color);
  if (colors) setSkinColors(el, colors);
  else backToBase();
}

function blendIn() {
  const el = overlayEl();
  if (!el || Date.now() < typingUntil) return;
  const r = el.getBoundingClientRect();
  const card = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height * 0.6).find((x) => x.classList?.contains('card'));
  camo(card ? getComputedStyle(card).backgroundColor : '');
}

// Night: eyes closed and a little "zZz"; she wakes up at 06:00.
function checkSleep() {
  overlayEl()?.closest('.cham-overlay')?.classList.toggle('sleeping', isNight());
}

export function startLizard(root) {
  bubble = h('div', { class: 'cham-bubble', role: 'status', hidden: true, onclick: () => (bubble.hidden = true) });
  root.append(bubble);
  const btn = overlayEl()?.closest('.cham-overlay');
  btn?.append(h('span', { class: 'zzz', 'aria-hidden': 'true' }, 'z', h('span', {}, 'z'), h('span', {}, 'Z')));
  // Tapping her brings the bubble up again (by day).
  btn?.addEventListener('click', () => {
    const text = !isNight() && nudge();
    if (text) say(text, 5000);
  });
  // Camouflage: as the page scrolls she takes on the color of the card behind her.
  let queued = false;
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      blendIn();
    });
  }, { passive: true });
  setTimeout(blendIn, 300);
  checkSleep();
  setInterval(checkSleep, 60000);
  const greet = () => {
    if (Date.now() - lastHello < 30 * 60000) return;
    lastHello = Date.now();
    const text = !isNight() && nudge();
    if (text) setTimeout(() => say(text, 6000), 900);
  };
  greet();
  document.addEventListener('visibilitychange', () => !document.hidden && greet());
}
