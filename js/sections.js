import { h } from './dom.js';
import { getState } from './store.js';
import { priorityRank } from './model.js';
import { Check, PriorityPill, DuePill, Segmented, PageHead, Empty, AddRow, SwipeRow, RoundBtn } from './ui.js';
import { icon } from './icons.js';
import { addItem, tick, removeItem, addList } from './actions.js';
import { openItem, openListMenu } from './editors.js';
import { Illustration } from './illustrations.js';
import { Chameleon } from './mascot.js';

const items = (kind) => getState().items.filter((t) => t.kind === kind);

// One line in a list: tick, title, a few quiet details. To-dos open their details on tap;
// shopping items don't. Slide right to delete.
function ItemRow(t) {
  const subs = t.subtasks?.length ? `${t.subtasks.filter((x) => x.done).length}/${t.subtasks.length}` : null;
  const title = h('span', { class: 'row-title', dir: 'auto' }, t.title, t.qty && h('span', { class: 'qty' }, ` × ${t.qty}`));
  const meta = t.kind === 'task' && (t.priority || t.due || subs) && h('span', { class: 'row-meta' }, PriorityPill(t.priority), DuePill(t.due, t.done), subs && h('span', { class: 'pill' }, subs));
  const main = t.kind === 'task' ? h('button', { class: 'row-main', onclick: () => openItem(t.id) }, title, meta) : h('div', { class: 'row-main' }, title);
  return SwipeRow(h('div', { class: 'row-item' }, Check(false, (e) => tick(t.id, e.currentTarget), t.title), main), () => removeItem(t.id), t.title);
}

// An empty list or page: the chameleon sits there with a gentle line.
const LizardEmpty = (text) => h('div', { class: 'lizard-empty' }, Chameleon({ size: 52, label: '' }), h('p', {}, text));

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
          h('h2', { class: 'card-title', dir: 'auto' }, l.label),
          RoundBtn('dots', `עריכת הרשימה ${l.label}`, () => openListMenu(l.key), 'ghost small'),
        ),
        list.length > 0 ? h('div', { class: 'list' }, list.map(ItemRow)) : LizardEmpty('ריק פה. מה בא לך להוסיף?'),
        AddRow(l.placeholder || 'להוסיף…', (title) => addItem({ kind: l.kind, title, list: l.key }), `add-${l.key}`),
      );
    }),
    h('section', { class: 'card new-list' }, AddRow('+ רשימה חדשה', addList, 'add-list')),
  );
}

// ---------- Ideas: now (ideas) and someday (dreams) ----------
// Each idea gets an illustration picked from its words. Deleting happens in edit mode
// ("עריכה" at the top), not from a button on every card.
const IDEA_TABS = {
  idea: { label: 'עכשיו', placeholder: 'רעיון חדש…', empty: 'עוד אין רעיונות. כל רעיון קטן נחשב!' },
  dream: { label: 'מתישהו', placeholder: 'מתישהו הייתי רוצה…', empty: 'עוד אין חלומות. מותר לחלום בגדול!' },
};

export function IdeasView({ ui, set }) {
  const tab = ui.ideasTab || 'idea';
  const cfg = IDEA_TABS[tab];
  const list = items(tab).filter((t) => !t.done);
  const editing = !!ui.ideasEdit && list.length > 0;
  return h(
    'section',
    { class: 'page' },
    PageHead('רעיונות', null, list.length > 0 && h('button', { class: `chip edit-toggle${editing ? ' on' : ''}`, onclick: () => set({ ideasEdit: !editing }) }, editing ? 'סיום' : 'עריכה')),
    Segmented(Object.entries(IDEA_TABS).map(([k, v]) => [k, v.label]), tab, (v) => set({ ideasTab: v, ideasEdit: false })),
    h('section', { class: 'card white' }, AddRow(cfg.placeholder, (title) => addItem({ kind: tab, title }), `add-${tab}`)),
    list.length
      ? h(
          'div',
          { class: `tiles${editing ? ' editing' : ''}` },
          list.map((t, i) =>
            h(
              'div',
              { class: `tile ${['lilac', 'lime', 'white'][i % 3]}` },
              editing && h('button', { class: 'tile-del', 'aria-label': `למחוק: ${t.title}`, onclick: () => removeItem(t.id) }, icon('trash', 18)),
              h('span', { class: 'tile-illo' }, Illustration(t.title, 52)),
              h('span', { class: 'tile-title', dir: 'auto' }, t.title),
              t.notes && h('span', { class: 'tile-notes', dir: 'auto' }, t.notes),
            ),
          ),
        )
      : LizardEmpty(cfg.empty),
  );
}
