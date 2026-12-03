import { h, fill } from './dom.js';
import { getState, update, migrate, newItem } from './store.js';
import { openSheet } from './sheet.js';
import { uid } from './util.js';
import { shortDate } from './dates.js';

// "משהו חסר?": finds her things that are on the phone but not showing in the lists, and brings
// them back on request. Nothing is restored on its own. Sources:
//   • calendar events (older versions turned items with a day/time into events; the calendar tab is gone)
//   • ticked items (hidden once ticked)
//   • the quiet daily copies of the last 7 days (`calm-week-snapshots`), for anything deleted since
const SNAP_KEY = 'calm-week-snapshots';

function snapshots() {
  try {
    return Object.entries(JSON.parse(localStorage.getItem(SNAP_KEY) || '{}')).map(([day, st]) => [day, migrate(structuredClone(st))]);
  } catch {
    return [];
  }
}

export function lostThings() {
  const s = getState();
  const shown = new Set(s.items.filter((t) => !t.done).map((t) => t.id));
  const openTitles = new Set(s.items.filter((t) => !t.done).map((t) => t.title.trim()));
  const seen = new Set();
  const out = [];
  const add = (c) => {
    const key = c.title.trim();
    if (!key || seen.has(c.id) || seen.has(`t:${key}`) || openTitles.has(key)) return;
    seen.add(c.id);
    seen.add(`t:${key}`);
    out.push(c);
  };
  for (const e of s.events) add({ id: e.id, title: e.title, from: `מהיומן · ${shortDate(e.date)}`, how: 'event', e });
  for (const t of s.items) if (t.done && (t.kind === 'task' || t.kind === 'shop' || t.kind === 'idea' || t.kind === 'dream')) add({ id: t.id, title: t.title, from: 'סומן', how: 'done', t });
  for (const [day, st] of snapshots().reverse()) {
    for (const t of st.items) if (!t.done && !shown.has(t.id) && !s.items.some((x) => x.id === t.id)) add({ id: t.id, title: t.title, from: `מהעותק של ${shortDate(day)}`, how: 'copy', t });
    for (const e of st.events) if (!s.events.some((x) => x.id === e.id)) add({ id: e.id, title: e.title, from: `מהעותק של ${shortDate(day)}`, how: 'event', e });
  }
  return out;
}

const listFor = (s, kind, wish) => (s.lists.some((l) => l.key === wish && l.kind === kind) ? wish : s.lists.find((l) => l.kind === kind)?.key ?? s.lists[0]?.key);

function bringBack(c) {
  update((s) => {
    if (c.how === 'done') {
      const t = s.items.find((x) => x.id === c.id);
      if (t) {
        t.done = false;
        t.doneAt = null;
        if (t.kind === 'task' || t.kind === 'shop') t.list = listFor(s, t.kind, t.list);
      }
    } else if (c.how === 'copy') {
      const t = newItem({ ...structuredClone(c.t), done: false });
      if (t.kind === 'task' || t.kind === 'shop') t.list = listFor(s, t.kind, t.list);
      s.items.push(t);
    } else {
      // A calendar event comes back as a to-do (with its day as the "עד מתי" date).
      s.items.push(newItem({ id: uid(), kind: 'task', title: c.e.title, notes: c.e.notes || '', due: c.e.date ?? null, list: listFor(s, 'task', 'chores') }));
      s.events = s.events.filter((x) => x.id !== c.id);
    }
  });
}

export function openRecover() {
  openSheet((close) => {
    const body = h('div', { class: 'sheet-body' });
    const paint = () => {
      const lost = lostThings();
      fill(
        body,
        h('h2', { class: 'sheet-title' }, 'משהו חסר?'),
        lost.length
          ? [
              h('p', { class: 'soft' }, 'אלה דברים שנשמרו בטלפון אבל לא מופיעים ברשימות. אפשר להחזיר כל אחד, או הכל.'),
              h('button', { class: 'btn', onclick: () => {
                lost.forEach(bringBack);
                close();
              } }, `להחזיר הכל (${lost.length})`),
              h(
                'div',
                { class: 'list recover-list' },
                lost.map((c) =>
                  h(
                    'div',
                    { class: 'recover-row' },
                    h('div', { class: 'row-main' }, h('span', { class: 'row-title', dir: 'auto' }, c.title), h('span', { class: 'soft small' }, c.from)),
                    h('button', { class: 'chip', onclick: () => {
                      bringBack(c);
                      paint();
                    } }, 'להחזיר'),
                  ),
                ),
              ),
            ]
          : h('p', { class: 'soft' }, 'לא מצאתי בטלפון שום דבר שלא מופיע ברשימות.'),
      );
    };
    paint();
    return body;
  });
}
