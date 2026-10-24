import { h } from './dom.js';
import { load, subscribe, getState } from './store.js';
import { todayStr, startOfWeek, addDays, daysBetween, weekRangeLabel } from './dates.js';
import * as gcal from './gcal.js';
import { WeekView } from './week.js';
import { RoutinesView } from './routinesView.js';
import { DrawerView } from './drawer.js';
import { PlanBanner } from './planning.js';
import { openQuickAdd } from './quickAdd.js';
import { openSettings, EVENTS_CHANGED } from './settings.js';
import { findSuggestion } from './suggest.js';

const ui = {
  day: todayStr(),
  weekStart: startOfWeek(todayStr()),
  events: [],
  skip: 0,
  drawerOpen: false,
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
    RoutinesView({ today }),
    DrawerView({
      open: ui.drawerOpen,
      onToggle: () => {
        ui.drawerOpen = !ui.drawerOpen;
        render();
      },
    }),
    h('button', { class: 'fab', 'aria-label': 'הוספה מהירה', onclick: () => openQuickAdd() }, '+'),
  ];
  document.getElementById('app').replaceChildren(...parts.filter(Boolean));
}

function Header(today) {
  const current = startOfWeek(today);
  const offset = daysBetween(current, ui.weekStart) / 7;
  const title = offset === 0 ? 'השבוע' : offset === 1 ? 'שבוע הבא' : offset === -1 ? 'שבוע שעבר' : 'שבוע';
  return h(
    'header',
    { class: 'top' },
    h(
      'div',
      { class: 'top-title' },
      h('div', { class: 'top-label' }, title),
      h('h1', {}, weekRangeLabel(ui.weekStart)),
    ),
    h(
      'div',
      { class: 'top-nav' },
      offset !== 0 && h('button', { class: 'mini', onclick: () => goWeek(current) }, 'להשבוע'),
      // Arrows follow the calendar grid, which runs Sunday-left like Google Calendar.
      h(
        'div',
        { class: 'top-arrows', dir: 'ltr' },
        h('button', { class: 'icon-btn', 'aria-label': 'שבוע קודם', onclick: () => goWeek(addDays(ui.weekStart, -7)) }, '‹'),
        h('button', { class: 'icon-btn', 'aria-label': 'שבוע הבא', onclick: () => goWeek(addDays(ui.weekStart, 7)) }, '›'),
      ),
      h('button', { class: 'icon-btn', 'aria-label': 'הגדרות', onclick: openSettings }, '⚙︎'),
    ),
  );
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
window.addEventListener(EVENTS_CHANGED, loadEvents);

load();
subscribe(render);
gcal.preload();
render();
loadEvents();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
