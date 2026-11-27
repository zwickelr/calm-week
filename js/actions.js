import { update, getState, taskById } from './store.js';
import { uid } from './util.js';
import { toast } from './sheet.js';

export function addTask(fields) {
  const t = {
    id: uid(),
    title: '',
    type: 'someday',
    notes: '',
    done: false,
    createdAt: Date.now(),
    ...fields,
  };
  update((s) => s.tasks.push(t));
  return t;
}

export function editTask(id, patch) {
  update((s) => Object.assign(s.tasks.find((t) => t.id === id), patch));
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
  toast('נמחק', { action: 'ביטול', onAction: () => addTask(t) });
}

export function setPref(key, value) {
  update((s) => {
    s.prefs[key] = value;
  });
}

export const prefs = () => getState().prefs;
