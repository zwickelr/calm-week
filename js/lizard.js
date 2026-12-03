import { h } from './dom.js';
import { getState } from './store.js';
import { todayStr } from './dates.js';
import { hop, nextSkin, overlayEl } from './mascot.js';

// What the chameleon says and does: hello when the app opens (with a gentle nudge from her
// lists), cheering when something is ticked, an idea when tapped, and sleep at night.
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
  if (ideas.length) return `${hi}${mark} מה דעתך לחזור לרעיון: ${pick(ideas).title}?`;
  return `${hi}${mark} מה בא לך להוסיף היום?`;
}

function suggestion() {
  const pool = open((t) => t.list === 'fun' || t.kind === 'idea' || t.kind === 'dream');
  return pool.length ? `מה דעתך: ${pick(pool).title}?` : 'אני פה איתך 💚';
}

const CHEERS = ['יש! 🎉', 'כל הכבוד!', 'איזה יופי 💚', 'עוד אחד בפנים!', 'וואו, את תותחית!', 'ככה עושים את זה ✨'];

// Something was ticked: hop, change color, cheer.
export function celebrate() {
  if (isNight()) return;
  hop();
  nextSkin();
  say(pick(CHEERS), 2600);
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
  // Tapping her: a new color and an idea (or a sleepy reply at night).
  btn?.addEventListener('click', () => {
    if (isNight()) say('שששש... לילה טוב 🌙', 2600);
    else say(suggestion(), 5000);
  });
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
