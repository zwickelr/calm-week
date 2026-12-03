import { h } from './dom.js';
import { getState } from './store.js';
import { todayStr } from './dates.js';
import { hop, nextSkin, overlayEl, skinFrom, setSkinColors, backToBase } from './mascot.js';

// What the chameleon says and does: hello when the app opens (with a gentle nudge from her
// lists), cheering when something is ticked, blending into the list behind her (or the one being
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

function hello() {
  const hr = new Date().getHours();
  const hi = hr < 12 ? 'בוקר טוב רותם' : hr < 17 ? 'צהריים טובים רותם' : 'ערב טוב רותם';
  const mark = hr < 12 ? ' ☀️' : hr >= 17 ? ' 🌙' : '';
  const today = todayStr();
  const due = open((t) => t.kind === 'task' && ((t.due && t.due <= today) || t.priority === 'urgent'));
  if (due.length) return `${hi}${mark} יש לך היום: ${pick(due).title}`;
  const fun = open((t) => t.list === 'fun');
  if (fun.length) return `${hi}${mark} אולי היום: ${pick(fun).title}?`;
  const ideas = open((t) => t.kind === 'idea' || t.kind === 'dream');
  if (ideas.length) return `${hi}${mark} אולי היום: ${pick(ideas).title}?`;
  return `${hi}${mark} מה בא לך להוסיף היום?`;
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
  // Tapping her brings her bubble up again: hello and a nudge (a sleepy reply at night).
  btn?.addEventListener('click', () => say(isNight() ? 'שששש... לילה טוב 🌙' : hello(), isNight() ? 2600 : 5000));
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
    setTimeout(() => say(isNight() ? 'זה מאוחר... לילה טוב רותם 🌙' : hello(), 6000), 900);
  };
  greet();
  document.addEventListener('visibilitychange', () => !document.hidden && greet());
}
