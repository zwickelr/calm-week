import { seed } from './seed.js';
import { todayStr } from './dates.js';
import { MOMENT_TYPES } from './types.js';

const KEY = 'calm-week-v1';
let state;
const subs = new Set();

export function load() {
  try {
    state = JSON.parse(localStorage.getItem(KEY));
  } catch {
    state = null;
  }
  if (!state) state = seed(todayStr());
  state.prefs ??= {};
  rollover(todayStr());
  save();
  return state;
}

export const getState = () => state;

export function update(fn) {
  fn(state);
  save();
  subs.forEach((s) => s(state));
}

export function replaceAll(next) {
  state = { tasks: [], routines: [], ...next, prefs: next.prefs ?? {} };
  save();
  subs.forEach((s) => s(state));
}

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export const taskById = (id) => state.tasks.find((t) => t.id === id);
export const routineById = (id) => state.routines.find((r) => r.id === id);

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

// No guilt: unfinished tasks from past days go quietly back to the drawer,
// and moments that already passed (appointments, fixed events, markers) just end.
function rollover(today) {
  for (const t of state.tasks) {
    if (t.done || !t.date || t.date >= today) continue;
    if (MOMENT_TYPES.has(t.type)) {
      t.done = true;
      t.doneAt = Date.now();
    } else {
      t.date = null;
      t.time = null;
      t.gEventId = null;
    }
  }
  const dismissed = state.prefs.dismissed ?? {};
  for (const key of Object.keys(dismissed)) if (key.slice(0, 10) < today) delete dismissed[key];
  state.prefs.dismissed = dismissed;
}
