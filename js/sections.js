import { h } from './dom.js';
import { getState } from './store.js';
import { LISTS, priorityRank } from './model.js';
import { Check, PriorityPill, DuePill, Segmented, PageHead, Empty, AddRow } from './ui.js';
import { icon } from './icons.js';
import { addItem, setDone, update } from './actions.js';
import { openItem } from './editors.js';

const items = (kind) => getState().items.filter((t) => t.kind === kind);

// One line in any list: tick, title, a few quiet details. Tap to open.
function ItemRow(t) {
  const subs = t.subtasks?.length ? `${t.subtasks.filter((s) => s.done).length}/${t.subtasks.length}` : null;
  return h(
    'div',
    { class: `row-item${t.done ? ' done' : ''}` },
    Check(t.done, () => setDone(t.id, !t.done), t.title),
    h(
      'button',
      { class: 'row-main', onclick: () => openItem(t.id) },
      h('span', { class: 'row-title', dir: 'auto' }, t.title, t.qty && h('span', { class: 'qty' }, ` × ${t.qty}`)),
      (t.priority || t.due || subs) && h('span', { class: 'row-meta' }, PriorityPill(t.priority), DuePill(t.due, t.done), subs && h('span', { class: 'pill' }, subs)),
    ),
  );
}

const byPriority = (a, b) => priorityRank(a.priority) - priorityRank(b.priority) || (a.due ?? '9').localeCompare(b.due ?? '9');

const inList = (l) => (t) => t.kind === l.kind && (!l.list || t.list === l.list);

// ---------- Lists: the main tab ----------
export function ListsView() {
  const all = getState().items;
  const done = all.filter((t) => t.done && LISTS.some((l) => inList(l)(t)));
  return h(
    'section',
    { class: 'page' },
    PageHead('רשימות', null),
    LISTS.map((l) => {
      const list = all.filter((t) => inList(l)(t) && !t.done).sort(byPriority);
      return h(
        'section',
        { class: `card ${l.card}` },
        h(
          'div',
          { class: 'card-head' },
          h('div', {}, h('h2', { class: 'card-title' }, l.label, list.length > 0 && h('span', { class: 'count' }, list.length)), h('p', { class: 'card-sub' }, l.hint)),
        ),
        list.length > 0 && h('div', { class: 'list' }, list.map(ItemRow)),
        AddRow(l.placeholder, (title) => addItem({ kind: l.kind, title, ...(l.list ? { list: l.list } : {}) }), `add-${l.key}`),
      );
    }),
    done.length > 0 &&
      h(
        'details',
        { class: 'card white bought' },
        h('summary', { class: 'card-title' }, `סומנו (${done.length})`),
        h('div', { class: 'list' }, done.map(ItemRow)),
        h('button', { class: 'link-btn', onclick: () => update((s) => {
          s.items = s.items.filter((t) => !done.includes(t));
        }) }, 'לנקות'),
      ),
  );
}

// ---------- Ideas: now (ideas) and someday (dreams) ----------
const IDEA_TABS = {
  idea: { label: 'עכשיו', hint: 'דברים ליצור, לעצב או לבדוק, בלי להתחייב', placeholder: 'רעיון חדש…', empty: 'כל רעיון קטן נחשב' },
  dream: { label: 'מתישהו', hint: 'דברים שהייתי רוצה לחוות או ללמוד', placeholder: 'מתישהו הייתי רוצה…', empty: 'מותר לחלום בגדול' },
};

export function IdeasView({ ui, set }) {
  const tab = ui.ideasTab || 'idea';
  const cfg = IDEA_TABS[tab];
  const list = items(tab).filter((t) => !t.done);
  return h(
    'section',
    { class: 'page' },
    PageHead('רעיונות', cfg.hint),
    Segmented(Object.entries(IDEA_TABS).map(([k, v]) => [k, v.label]), tab, (v) => set({ ideasTab: v })),
    h('section', { class: 'card white' }, AddRow(cfg.placeholder, (title) => addItem({ kind: tab, title }), `add-${tab}`)),
    list.length
      ? h(
          'div',
          { class: 'tiles' },
          list.map((t, i) =>
            h(
              'button',
              { class: `tile ${['lilac', 'lime', 'white'][i % 3]}`, onclick: () => openItem(t.id) },
              h('span', { class: 'tile-icon' }, icon('arrow', 18)),
              h('span', { class: 'tile-title', dir: 'auto' }, t.title),
              t.notes && h('span', { class: 'tile-notes', dir: 'auto' }, t.notes),
            ),
          ),
        )
      : Empty('עוד אין כאן כלום', cfg.empty),
  );
}
