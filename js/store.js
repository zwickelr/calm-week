import { seed } from './seed.js';
import { addMinutes } from './dates.js';

const KEY = 'calm-week-v1';
let state;
const subs = new Set();

export function load() {
  try {
    state = JSON.parse(localStorage.getItem(KEY));
  } catch {
    state = null;
  }
  if (!state) state = { ...seed(), seeded: true, savedAt: 0 };
  state.prefs ??= {};
  state.events ??= [];
  moveDatedTasks();
  save();
  return state;
}

export const getState = () => state;

export function update(fn) {
  fn(state);
  save(true);
  subs.forEach((s) => s(state));
}

export function replaceAll(next) {
  state = { tasks: [], events: [], ...next, prefs: next.prefs ?? {} };
  save();
  subs.forEach((s) => s(state));
}

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export const taskById = (id) => state.tasks.find((t) => t.id === id);

// savedAt only moves on real changes, so the backup can tell which copy is newer.
function save(changed = false) {
  if (changed) {
    state.savedAt = Date.now();
    delete state.seeded;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

// Lists are only lists now: anything that still had a day becomes a calendar event
// (sent to Google on the next connect) and leaves the lists.
function moveDatedTasks() {
  for (const t of state.tasks) {
    if (!t.date) continue;
    if (!t.done && !t.gEventId) {
      const end = t.time ? addMinutes(t.date, t.time, t.duration || 60).slice(11, 16) : null;
      state.events.push({ id: t.id, title: t.title, date: t.date, time: t.time || null, end, span: 1, colorId: null });
    }
    t.done = t.done || !!t.gEventId;
  }
  state.tasks = state.tasks.filter((t) => !t.date || t.done);
  for (const t of state.tasks) {
    t.date = null;
    t.time = null;
    delete t.gEventId;
  }
}
