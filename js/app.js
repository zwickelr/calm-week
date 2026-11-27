import { h } from './dom.js';
import { load, subscribe } from './store.js';
import { todayStr, startOfWeek, addDays, daysBetween, weekRangeLabel } from './dates.js';
import * as gcal from './gcal.js';
import { localEvents, pushPending } from './events.js';
import { WeekView, restoreScroll } from './week.js';
import { DrawerView } from './drawer.js';
import { startAutoBackup, restoreFromDrive } from './backup.js';
import { toast } from './sheet.js';

const ui = {
  day: todayStr(),
  weekStart: startOfWeek(todayStr()),
  gEvents: [],
};

function render() {
  const today = todayStr();
  const events = [...ui.gEvents, ...localEvents(ui.weekStart, addDays(ui.weekStart, 7))];
  document.getElementById('app').replaceChildren(
    Header(today),
    WeekView({ weekStart: ui.weekStart, today, events, onWeek: (days) => goWeek(addDays(ui.weekStart, days)) }),
    DrawerView(),
  );
  restoreScroll();
}

// Just the week and its arrows; no titles, no settings.
function Header(today) {
  const current = startOfWeek(today);
  const offset = daysBetween(current, ui.weekStart) / 7;
  return h(
    'header',
    { class: 'sub-row' },
    h('span', { class: 'week-range' }, weekRangeLabel(ui.weekStart)),
    h(
      'div',
      { class: 'top-nav' },
      gcal.isConfigured() && !gcal.isConnected() && h('button', { class: 'mini', onclick: connectGoogle }, 'חיבור לגוגל'),
      offset !== 0 && h('button', { class: 'mini', onclick: () => goWeek(current) }, 'להשבוע'),
      // Arrows follow the calendar grid, which runs Sunday-left like Google Calendar.
      h(
        'div',
        { class: 'top-arrows', dir: 'ltr' },
        h('button', { class: 'icon-btn', 'aria-label': 'שבוע קודם', onclick: () => goWeek(addDays(ui.weekStart, -7)) }, '‹'),
        h('button', { class: 'icon-btn', 'aria-label': 'שבוע הבא', onclick: () => goWeek(addDays(ui.weekStart, 7)) }, '›'),
      ),
    ),
  );
}

async function connectGoogle() {
  try {
    await gcal.connect();
    await restoreFromDrive();
    toast('מחובר לגוגל 🌿');
  } catch {
    toast('החיבור לא הצליח. אפשר לנסות שוב.');
  }
  render();
  loadEvents();
}

function goWeek(start) {
  ui.weekStart = start;
  ui.gEvents = gcal.wasConnected() ? gcal.cachedEvents(start) : [];
  render();
  loadEvents();
}

// Google is the calendar: send what waited on the phone, then read the week.
async function loadEvents() {
  const week = ui.weekStart;
  if (!gcal.isConnected()) {
    ui.gEvents = gcal.wasConnected() ? gcal.cachedEvents(week) : [];
    render();
    return;
  }
  try {
    await pushPending();
  } catch {
    // Stays on the phone; next time.
  }
  try {
    const events = await gcal.listRange(week, addDays(week, 7));
    if (week === ui.weekStart) {
      ui.gEvents = events;
      render();
    }
  } catch {
    // Offline or token expired: keep what's on screen.
  }
}

window.addEventListener('cal-changed', loadEvents);

// Coming back to the app: jump to the current week on a new day, and catch up with Google.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (ui.day !== todayStr()) {
    ui.day = todayStr();
    ui.weekStart = startOfWeek(ui.day);
    load();
  }
  render();
  loadEvents();
});

load();
subscribe(render);
gcal.preload();
startAutoBackup();
render();
loadEvents();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
