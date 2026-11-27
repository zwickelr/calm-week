import { h } from './dom.js';
import { getState } from './store.js';
import { priorityRank } from './model.js';
import { Check, PriorityPill, DuePill, Segmented, PageHead, Empty, AddRow, SwipeRow, RoundBtn } from './ui.js';
import { icon } from './icons.js';
import { addItem, tick, removeItem, addList, removeList, nextListColor } from './actions.js';
import { openItem } from './editors.js';

const items = (kind) => getState().items.filter((t) => t.kind === kind);

// One line in a list: tick, title, a few quiet details. To-dos open their details on tap;
// shopping items don't. Slide right to delete.
function ItemRow(t) {
  const subs = t.subtasks?.length ? `${t.subtasks.filter((x) => x.done).length}/${t.subtasks.length}` : null;
  const title = h('span', { class: 'row-title', dir: 'auto' }, t.title, t.qty && h('span', { class: 'qty' }, ` × ${t.qty}`));
  const meta = t.kind === 'task' && (t.priority || t.due || subs) && h('span', { class: 'row-meta' }, PriorityPill(t.priority), DuePill(t.due, t.done), subs && h('span', { class: 'pill' }, subs));
  const main = t.kind === 'task' ? h('button', { class: 'row-main', onclick: () => openItem(t.id) }, title, meta) : h('div', { class: 'row-main' }, title);
  return SwipeRow(h('div', { class: 'row-item' }, Check(false, () => tick(t.id), t.title), main), () => removeItem(t.id), t.title);
}

const byPriority = (a, b) => priorityRank(a.priority) - priorityRank(b.priority) || (a.due ?? '9').localeCompare(b.due ?? '9');

// ---------- Lists: the main tab ----------
export function ListsView() {
  const { items, lists } = getState();
  return h(
    'section',
    { class: 'page' },
    PageHead('רשימות', null),
    lists.map((l) => {
      const list = items.filter((t) => t.list === l.key && t.kind === l.kind && !t.done).sort(byPriority);
      const hex = l.card.startsWith('#');
      return h(
        'section',
        { class: `card ${hex ? 'tint' : l.card}`, style: hex ? { '--card-bg': l.card } : {} },
        h(
          'div',
          { class: 'card-head' },
          // Tapping the title tries the next color.
          h('h2', {}, h('button', { class: 'card-title', dir: 'auto', 'aria-label': `${l.label}: לגעת כדי להחליף צבע`, onclick: () => nextListColor(l.key) }, l.label, l.showColor && h('span', { class: 'pill hex', dir: 'ltr' }, l.card))),
          l.custom && RoundBtn('trash', `למחוק את הרשימה ${l.label}`, () => removeList(l.key), 'ghost small'),
        ),
        list.length > 0 && h('div', { class: 'list' }, list.map(ItemRow)),
        AddRow(l.placeholder || 'להוסיף…', (title) => addItem({ kind: l.kind, title, list: l.key }), `add-${l.key}`),
      );
    }),
    h('section', { class: 'card new-list' }, AddRow('+ רשימה חדשה', addList, 'add-list')),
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
