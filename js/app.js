import { h } from './dom.js';
import { load, subscribe } from './store.js';
import { todayStr } from './dates.js';
import { CalendarView, restoreScroll } from './calendar.js';
import { TodayView, TasksView, ShopView, IdeasView } from './sections.js';
import { openNew } from './editors.js';
import { icon } from './icons.js';
import { startAutoBackup } from './backup.js';
import { mountMascot, mascotFollow } from './mascot.js';

// Five sections, a floating tab bar, and a round "+" for quick capture.
const TABS = [
  ['today', 'היום', 'home'],
  ['calendar', 'יומן', 'calendar'],
  ['tasks', 'משימות', 'check'],
  ['shop', 'קניות', 'cart'],
  ['ideas', 'רעיונות', 'bulb'],
];
// What "+" adds by default on each tab.
const ADD_KIND = { today: 'task', calendar: 'event', tasks: 'task', shop: 'shop', ideas: 'idea' };
// The chameleon takes on a color per tab.
const TAB_SKIN = { today: 'teal', calendar: 'lilac', tasks: 'lime', shop: 'peach', ideas: 'pink' };

const UI_KEY = 'rotemly-ui';
const ui = { tab: 'today', day: todayStr(), cal: { mode: 'week', anchor: todayStr(), filter: null }, taskFilter: 'open', ideasTab: 'idea' };
try {
  const saved = JSON.parse(sessionStorage.getItem(UI_KEY));
  if (saved) Object.assign(ui, saved, { day: todayStr() });
} catch {
  // A fresh start is fine.
}

function set(patch) {
  Object.assign(ui, patch);
  try {
    sessionStorage.setItem(UI_KEY, JSON.stringify(ui));
  } catch {
    // Nice to have only.
  }
  render();
}

const go = (tab) => {
  mascotFollow(TAB_SKIN[tab]);
  set({ tab });
  window.scrollTo(0, 0);
};

function render() {
  const today = todayStr();
  const ctx = { today, ui, set, go };
  const page = {
    today: () => TodayView(ctx),
    calendar: () => CalendarView({ today, cal: ui.cal, setCal: (p) => set({ cal: { ...ui.cal, ...p } }) }),
    tasks: () => TasksView(ctx),
    shop: () => ShopView(ctx),
    ideas: () => IdeasView(ctx),
  }[ui.tab]();
  const add = () => openNew(ui.tab === 'ideas' ? ui.ideasTab : ADD_KIND[ui.tab], ui.tab === 'calendar' ? { event: { date: ui.cal.anchor >= today && ui.cal.mode === '3day' ? ui.cal.anchor : today } } : {});
  document.getElementById('app').replaceChildren(page);
  document.getElementById('dock').replaceChildren(
    h(
      'nav',
      { class: 'tabbar', 'aria-label': 'מדורים' },
      TABS.map(([k, label, ic]) =>
        h('button', { class: `tab${ui.tab === k ? ' on' : ''}`, 'aria-label': label, 'aria-current': ui.tab === k ? 'page' : null, onclick: () => go(k) }, icon(ic, 22), h('span', { class: 'tab-label' }, label)),
      ),
    ),
    h('button', { class: 'fab', 'aria-label': 'להוסיף', onclick: add }, icon('plus', 26)),
  );
  if (ui.tab === 'calendar') restoreScroll();
}

// Coming back on a new day: start from today.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (ui.day !== todayStr()) {
    ui.day = todayStr();
    ui.cal.anchor = ui.day;
    load();
  }
  render();
});

load();
mountMascot(document.getElementById('mascot'));
mascotFollow(TAB_SKIN[ui.tab]);
subscribe(render);
startAutoBackup();
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
