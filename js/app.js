import { h } from './dom.js';
import { load, subscribe, getState } from './store.js';
import { todayStr, startOfWeek, addDays, daysBetween, weekRangeLabel } from './dates.js';
import * as gcal from './gcal.js';
import { WeekView } from './week.js';
import { DrawerView } from './drawer.js';
import { PlanBanner } from './planning.js';
import { mountQuickBar } from './quickAdd.js';
import { startAutoBackup, restoreFromDrive } from './backup.js';
import { toast } from './sheet.js';
import { findSuggestion } from './suggest.js';

const ui = {
  day: todayStr(),
  weekStart: startOfWeek(todayStr()),
  events: [],
  skip: 0,
};

function render() {
  const today = todayStr();
  const suggestion = findSuggestion(getState(), ui.events, ui.weekStart, today, ui.skip);
  ui.suggestion = suggestion;
  const parts = [
    Header(today),
    PlanBanner({ weekStart: ui.weekStart, today }),
    WeekView({
      weekStart: ui.weekStart,
      today,
      events: ui.events,
      suggestion,
      onSkip: () => {
        ui.skip += 1;
        render();
        return ui.suggestion;
      },
      onWeek: (days) => goWeek(addDays(ui.weekStart, days)),
    }),
    DrawerView(),
  ];
  document.getElementById('app').replaceChildren(...parts.filter(Boolean));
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
    await gcal.syncAll(todayStr());
    toast('מחובר לגוגל 🌿');
  } catch {
    toast('החיבור לא הצליח. אפשר לנסות שוב.');
  }
  render();
  loadEvents();
}

function goWeek(start) {
  ui.weekStart = start;
  ui.events = gcal.cachedEvents(start);
  ui.skip = 0;
  render();
  loadEvents();
}

async function loadEvents() {
  const week = ui.weekStart;
  if (!gcal.isConnected()) {
    ui.events = gcal.wasConnected() ? gcal.cachedEvents(week) : [];
    render();
    return;
  }
  try {
    const events = await gcal.listRange(week, addDays(week, 7));
    if (week === ui.weekStart) {
      ui.events = events;
      render();
    }
  } catch {
    // Offline or token expired: keep what's on screen.
  }
}

// Coming back to the app on a new day: roll over quietly and jump to the current week.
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
mountQuickBar(document.getElementById('quickbar'));
startAutoBackup();
render();
loadEvents();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
