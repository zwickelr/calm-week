import { update, getState, itemById, eventById, newItem } from './store.js';

export { update };
import { uid } from './util.js';
import { toast } from './sheet.js';
import { confetti } from './confetti.js';
import { celebrate } from './lizard.js';

// ---- Items: tasks, shopping, ideas, dreams ----

export function addItem(fields) {
  const t = newItem({ id: uid(), ...fields });
  update((s) => s.items.push(t));
  return t;
}

export function editItem(id, patch) {
  update((s) => Object.assign(s.items.find((t) => t.id === id), patch));
}

// Ticking: the circle shows ✓, confetti pops from it, then the item leaves the list.
export function tick(id, btn) {
  if (btn) {
    btn.classList.add('on');
    btn.textContent = '✓';
    const r = btn.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    celebrate();
  }
  // No message afterwards (she asked to remove it).
  setTimeout(() => setDone(id, true), btn ? 650 : 0);
}

export function addList(label) {
  const key = uid();
  update((s) => s.lists.push({ key, kind: 'task', label, card: 'white', custom: true }));
}

export function editList(key, patch) {
  update((s) => Object.assign(s.lists.find((l) => l.key === key), patch));
}

// Any list can be deleted, with its items; "ביטול" puts both back where they were.
export function removeList(key) {
  const s0 = getState();
  const at = s0.lists.findIndex((l) => l.key === key);
  const list = s0.lists[at];
  const items = s0.items.filter((t) => t.list === key);
  update((s) => {
    s.lists = s.lists.filter((l) => l.key !== key);
    s.items = s.items.filter((t) => t.list !== key);
  });
  toast(`הרשימה "${list.label}" נמחקה`, { action: 'ביטול', onAction: () => update((s) => {
    s.lists.splice(at, 0, list);
    s.items.push(...items);
  }) });
}

export function setDone(id, done) {
  update((s) => {
    const t = s.items.find((x) => x.id === id);
    t.done = done;
    t.doneAt = done ? Date.now() : null;
  });
}

export function removeItem(id) {
  const t = itemById(id);
  update((s) => {
    s.items = s.items.filter((x) => x.id !== id);
  });
  toast('נמחק', { action: 'ביטול', onAction: () => update((s) => s.items.push(t)) });
}

// An idea or dream becomes a task in place: same record, notes and tags kept.
export function promoteToTask(id) {
  const t = itemById(id);
  const lists = getState().lists;
  const list = (lists.find((l) => l.key === 'fun') ?? lists.find((l) => l.kind === 'task') ?? lists[0])?.key ?? 'fun';
  editItem(id, { kind: 'task', list, origin: t.kind, done: false });
  toast('עבר לכיף לעשות 🌱');
}

export function clearBought() {
  update((s) => {
    s.items = s.items.filter((x) => !(x.kind === 'shop' && x.done));
  });
}

// ---- Calendar events ----

export function saveEvent(id, fields) {
  if (id && eventById(id)) {
    update((s) => Object.assign(s.events.find((e) => e.id === id), fields));
    return id;
  }
  const e = { id: uid(), repeat: 'none', span: 1, skip: [], notes: '', category: null, ...fields };
  update((s) => s.events.push(e));
  return e.id;
}

// A task that turned into an appointment: the event is created and the task is done,
// so it isn't in two places.
export function taskToEvent(taskId, fields) {
  const id = saveEvent(null, { ...fields, fromTask: taskId });
  setDone(taskId, true);
  return id;
}

export function removeEvent(id, onlyDate = null) {
  const e = eventById(id);
  if (!e) return;
  if (onlyDate && e.repeat !== 'none') {
    update((s) => s.events.find((x) => x.id === id).skip.push(onlyDate));
    toast('נמחק רק הפעם', { action: 'ביטול', onAction: () => update((s) => {
      const x = s.events.find((y) => y.id === id);
      x.skip = x.skip.filter((d) => d !== onlyDate);
    }) });
    return;
  }
  update((s) => {
    s.events = s.events.filter((x) => x.id !== id);
  });
  toast('נמחק', { action: 'ביטול', onAction: () => update((s) => s.events.push(e)) });
}

export const prefs = () => getState().prefs;

export function setPref(key, value) {
  update((s) => {
    s.prefs[key] = value;
  });
}
