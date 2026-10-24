import { update, getState, taskById, routineById } from './store.js';
import { uid } from './util.js';
import { todayStr } from './dates.js';
import * as gcal from './gcal.js';
import { toast } from './sheet.js';

function sync(id) {
  gcal.syncTask(id).catch(() => toast('לא הצלחתי לעדכן את גוגל קלנדר כרגע'));
}

export function addTask(fields) {
  const t = {
    id: uid(),
    title: '',
    type: 'someday',
    date: null,
    time: null,
    notes: '',
    done: false,
    createdAt: Date.now(),
    ...fields,
  };
  update((s) => s.tasks.push(t));
  if (t.date) sync(t.id);
  return t;
}

export function editTask(id, patch) {
  update((s) => Object.assign(s.tasks.find((t) => t.id === id), patch));
  sync(id);
}

export function setDone(id, done) {
  update((s) => {
    const t = s.tasks.find((x) => x.id === id);
    t.done = done;
    t.doneAt = done ? Date.now() : null;
  });
}

export function removeTask(id) {
  const t = taskById(id);
  update((s) => {
    s.tasks = s.tasks.filter((x) => x.id !== id);
  });
  if (t?.gEventId) gcal.deleteEvent(t.gEventId).catch(() => {});
  toast('נמחק', { action: 'ביטול', onAction: () => addTask({ ...t, gEventId: null }) });
}

export function addRoutine(fields) {
  update((s) => s.routines.push({ id: uid(), emoji: '🔁', everyDays: 7, lastDone: todayStr(), ...fields }));
}

export function editRoutine(id, patch) {
  update((s) => Object.assign(s.routines.find((r) => r.id === id), patch));
}

export function removeRoutine(id) {
  const r = routineById(id);
  update((s) => {
    s.routines = s.routines.filter((x) => x.id !== id);
  });
  toast('השגרה נמחקה', { action: 'ביטול', onAction: () => update((s) => s.routines.push(r)) });
}

export function routineDone(id) {
  const before = routineById(id).lastDone;
  editRoutine(id, { lastDone: todayStr() });
  toast('יופי 🌿', { action: 'ביטול', onAction: () => editRoutine(id, { lastDone: before }) });
}

export function setPref(key, value) {
  update((s) => {
    s.prefs[key] = value;
  });
}

export const prefs = () => getState().prefs;
