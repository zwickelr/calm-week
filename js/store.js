import { seed } from './seed.js';
import { addMinutes } from './dates.js';
import { OLD_CATEGORY, DEFAULT_LISTS } from './model.js';

// Everything stays in this browser (localStorage); a backup file can be saved to iCloud.
// state = { v: 2, lists: [...], items: [...], events: [...], prefs: {} }
//   item:  { id, kind: task|shop|idea|dream, title, notes, done, doneAt, createdAt,
//            priority, due, tags[], avoiding, subtasks[], list (its list's key), qty (shop), status (idea) }
//   event: { id, title, date, time, end, span, category, notes, repeat, skip[], fromTask }
const KEY = 'calm-week-v1';
let state;
const subs = new Set();

export function load() {
  try {
    state = JSON.parse(localStorage.getItem(KEY));
  } catch {
    state = null;
  }
  state = migrate(state ?? { ...seed(), v: 2, seeded: true, savedAt: 0 });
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
  state = migrate(next);
  save(true);
  subs.forEach((s) => s(state));
}

export function subscribe(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export const itemById = (id) => state.items.find((t) => t.id === id);
export const eventById = (id) => state.events.find((t) => t.id === id);

// savedAt only moves on real changes, so a backup can tell which copy is newer.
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

// Old lists → the new sections. Nothing is dropped.
const OLD_KIND = {
  errand: ['task', { tags: ['סידורים'] }],
  fixed: ['task', {}],
  marker: ['task', {}],
  social: ['task', { tags: ['אישי'] }],
  solo: ['task', { tags: ['אישי'] }],
  sport: ['task', {}],
  someday: ['dream', {}],
  idea: ['idea', { status: 'captured' }],
  buy: ['shop', { list: 'buy' }],
};

export function migrate(s) {
  s = { prefs: {}, events: [], items: [], ...s };
  s.prefs ??= {};
  if (s.v !== 2) {
    for (const t of s.tasks ?? []) {
      // Anything that had a day is a calendar event.
      if (t.date && !t.done) {
        const end = t.time ? addMinutes(t.date, t.time, t.duration || 60).slice(11, 16) : null;
        s.events.push({ id: t.id, title: t.title, date: t.date, time: t.time || null, end, span: 1, notes: t.notes || '' });
        continue;
      }
      const [kind, extra] = OLD_KIND[t.type] ?? ['task', {}];
      s.items.push(newItem({ id: t.id, kind, title: t.title, notes: t.notes || '', done: !!t.done, doneAt: t.doneAt ?? null, createdAt: t.createdAt, ...extra }));
    }
    delete s.tasks;
    s.v = 2;
  }
  for (const e of s.events) {
    e.category ??= null;
    if (e.category in OLD_CATEGORY) e.category = OLD_CATEGORY[e.category];
    delete e.colorId;
    e.repeat ??= 'none';
    e.span ??= 1;
    e.skip ??= [];
    e.notes ??= '';
  }
  s.items = s.items.map(newItem);
  // The lists, including her own. Every task or shopping item belongs to one of them.
  s.lists ??= DEFAULT_LISTS.map((l) => ({ ...l }));
  for (const l of s.lists) if (l.card === 'peach') l.card = 'teal'; // she didn't like the orange
  // The color test for "כיף לקנות" is over (see below for her pick).
  if (!s.prefs.buyColorPicked) {
    s.lists = s.lists.filter((l) => l.key !== 'color-test');
    const buy = s.lists.find((l) => l.key === 'buy');
    if (buy) {
      buy.card = '#80E1FF';
      delete buy.showColor;
    }
    s.prefs.buyColorPicked = true;
  }
  // Her picks for "כיף לקנות" went #9EF3F5 → #9EE7FF → coral #FFAD99 → a brighter blue.
  // Back to blue, brighter than #9EE7FF.
  if (!s.prefs.buyColor80E1FF) {
    const buy = s.lists.find((l) => l.key === 'buy');
    if (buy) buy.card = '#80E1FF';
    s.prefs.buyColor80E1FF = true;
  }
  // An item whose list is gone moves to a list that exists, so nothing is ever hidden or lost.
  const keys = new Set(s.lists.map((l) => l.key));
  const home = (kind, wish) => (keys.has(wish) ? wish : s.lists.find((l) => l.kind === kind)?.key ?? s.lists[0]?.key ?? wish);
  for (const t of s.items) {
    if (t.kind === 'shop' && !keys.has(t.list)) t.list = home('shop', t.list === 'groceries' ? 'groceries' : 'buy');
    if (t.kind === 'task' && !keys.has(t.list)) t.list = home('task', 'chores');
  }
  return s;
}

export function newItem(fields) {
  return {
    id: fields.id,
    kind: 'task',
    title: '',
    notes: '',
    done: false,
    doneAt: null,
    createdAt: Date.now(),
    priority: null,
    due: null,
    tags: [],
    avoiding: false,
    subtasks: [],
    list: null,
    qty: '',
    status: 'captured',
    ...fields,
  };
}
