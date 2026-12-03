import { h } from './dom.js';
import { load, subscribe } from './store.js';
import { todayStr } from './dates.js';
import { ListsView, IdeasView } from './sections.js';
import { icon } from './icons.js';
import { startAutoBackup } from './backup.js';
import { mountMascot, mascotFollow } from './mascot.js';
import { startLizard, blendIn } from './lizard.js';

// Two tabs: lists (the main one) and ideas. She removed the calendar tab; its code
// (calendar.js) and her saved events are kept in case she wants it back.
// Things are added where they belong, in each list's own add row. Each tab has its own
// color for the selected circle.
const TABS = [
  ['lists', 'רשימות', 'check', '#bcadf4'],
  ['ideas', 'רעיונות', 'bulb', '#dcee6b'],
];
// The chameleon takes on a color per tab.
const TAB_SKIN = { lists: 'green', ideas: 'pink' };

const UI_KEY = 'rotemly-ui';
const ui = { tab: 'lists', day: todayStr(), cal: { mode: 'week', anchor: todayStr() }, ideasTab: 'idea' };
try {
  const saved = JSON.parse(sessionStorage.getItem(UI_KEY));
  if (saved) Object.assign(ui, saved, { day: todayStr() });
} catch {
  // A fresh start is fine.
}
if (!TABS.some(([k]) => k === ui.tab)) ui.tab = 'lists';
if (ui.cal.mode !== 'month') ui.cal.mode = 'week';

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
  const page = {
    lists: () => ListsView(),
    ideas: () => IdeasView({ ui, set }),
  }[ui.tab]();
  const app = document.getElementById('app');
  app.replaceChildren(page);
  // The chameleon blends into whatever card is now behind her.
  requestAnimationFrame(blendIn);
  document.getElementById('dock').replaceChildren(
    h(
      'nav',
      { class: 'tabbar', 'aria-label': 'מדורים' },
      TABS.map(([k, label, ic, color]) =>
        h('button', { class: `tab${ui.tab === k ? ' on' : ''}`, style: { '--tab-on': color }, 'aria-current': ui.tab === k ? 'page' : null, onclick: () => go(k) }, icon(ic, 22), h('span', { class: 'tab-label' }, label)),
      ),
    ),
  );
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
startLizard(document.getElementById('mascot'));
mascotFollow(TAB_SKIN[ui.tab]);
subscribe(render);
startAutoBackup();
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
