import { h } from './dom.js';
import { load, subscribe, getState } from './store.js';
import { todayStr, startOfWeek, addDays, daysBetween, weekRangeLabel } from './dates.js';
import * as gcal from './gcal.js';
import { WeekView } from './week.js';
import { RoutinesView } from './routinesView.js';
import { DrawerView } from './drawer.js';
import { PlanBanner } from './planning.js';
import { mountQuickBar } from './quickAdd.js';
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
  ];
  document.getElementById('app').replaceChildren(...parts.filter(Boolean));
}

// Like a wealth screen: small dotted label, one huge number, a quiet subtitle.
function Header(today) {
  const current = startOfWeek(today);
  const offset = daysBetween(current, ui.weekStart) / 7;
  const title = offset === 0 ? 'השבוע' : offset === 1 ? 'שבוע הבא' : offset === -1 ? 'שבוע שעבר' : 'שבוע';
  const end = addDays(ui.weekStart, 7);
  const planned = getState().tasks.filter((t) => t.date >= ui.weekStart && t.date < end && t.type !== 'marker').length;
  return h(
    'header',
    { class: 'top' },
    h(
      'div',
      { class: 'brand-row' },
      h('div', { class: 'brand' }, 'רגוע'),
      h('button', { class: 'avatar-btn', 'aria-label': 'הגדרות', onclick: openSettings }, '⚙︎'),
    ),
    h('div', { class: 'top-label' }, title),
    planned
      ? h('h1', { class: 'hero' }, h('span', { class: 'hero-num' }, planned), h('span', { class: 'hero-unit' }, planned === 1 ? 'דבר טוב' : 'דברים טובים'))
      : h('h1', { class: 'hero' }, h('span', { class: 'hero-unit big' }, 'שבוע פתוח')),
    h(
      'div',
      { class: 'sub-row' },
      h('span', { class: 'soft' }, weekRangeLabel(ui.weekStart)),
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
      ),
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
mountQuickBar(document.getElementById('quickbar'));
render();
loadEvents();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
