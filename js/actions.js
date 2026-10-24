import { update, getState, taskById } from './store.js';
import { uid } from './util.js';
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

export function setPref(key, value) {
  update((s) => {
    s.prefs[key] = value;
  });
}

export const prefs = () => getState().prefs;
