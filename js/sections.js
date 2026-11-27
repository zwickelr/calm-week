import { h } from './dom.js';
import { getState } from './store.js';
import { addDays, longDate, shortDate, HEB_DAYS, dow, hebrewLabel } from './dates.js';
import { occurrences, byWhen } from './recur.js';
import { SHOP_LISTS, SHOP_ORDER, IDEA_STATUS, categoryColor, textOn, priorityRank, CATEGORIES } from './model.js';
import { Check, PriorityPill, DuePill, Tag, Segmented, PageHead, RoundBtn, Empty, AddRow } from './ui.js';
import { icon } from './icons.js';
import { addItem, setDone, clearBought } from './actions.js';
import { openItem, openEvent, openNew } from './editors.js';
import { openBackup } from './backup.js';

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
      (t.priority || t.due || t.tags?.length || subs || t.avoiding) &&
        h('span', { class: 'row-meta' }, PriorityPill(t.priority), DuePill(t.due, t.done), subs && h('span', { class: 'pill' }, subs), t.avoiding && h('span', { class: 'pill avoid' }, 'דוחה'), (t.tags ?? []).map(Tag)),
    ),
  );
}

function EventRow(e, { withDay = false } = {}) {
  const c = categoryColor(e.category);
  return h(
    'button',
    { class: 'ev-row', onclick: () => openEvent(e.id, e.date) },
    h('span', { class: 'ev-time' }, withDay && h('b', {}, dayName(e.date)), e.time ? `${e.time}${e.end ? `–${e.end}` : ''}` : 'כל היום'),
    h('span', { class: 'ev-swatch', style: { background: c } }),
    h('span', { class: 'ev-title', dir: 'auto' }, e.title, e.repeat === 'hebrew' && h('span', { class: 'soft small' }, ` · ${hebrewLabel(e.date)}`)),
    e.category && h('span', { class: 'pill cat-pill', style: { background: c, color: textOn(c) } }, CATEGORIES[e.category].label),
  );
}

const dayName = (d) => `${HEB_DAYS[dow(d)]} ${shortDate(d)} · `;

const byPriority = (a, b) => priorityRank(a.priority) - priorityRank(b.priority) || (a.due ?? '9').localeCompare(b.due ?? '9');

// A big rounded card with a title and the round arrow, like the reference design.
function Card(title, cls, body, onArrow, count) {
  return h(
    'section',
    { class: `card ${cls}` },
    h('div', { class: 'card-head' }, h('h2', { class: 'card-title' }, title, count != null && h('span', { class: 'count' }, count)), onArrow && RoundBtn('arrow', `אל ${title}`, onArrow, 'white')),
    body,
  );
}

// ---------- Today ----------
export function TodayView({ today, go }) {
  const occ = occurrences(getState().events, today, addDays(today, 8)).sort(byWhen);
  const todayEvents = occ.filter((e) => e.date === today);
  const nextEvents = occ.filter((e) => e.date > today);
  const tasks = items('task').filter((t) => !t.done);
  const dueToday = tasks.filter((t) => t.due && t.due <= today).sort(byPriority);
  const urgent = [...tasks, ...items('shop').filter((t) => !t.done)].filter((t) => t.priority === 'urgent' && !(t.due && t.due <= today));
  const soonTasks = tasks.filter((t) => t.due && t.due > today && t.due <= addDays(today, 7)).sort((a, b) => a.due.localeCompare(b.due));
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'בוקר טוב' : hour < 18 ? 'צהריים טובים' : 'ערב טוב';

  return h(
    'section',
    { class: 'page' },
    PageHead(`${hello}, רותם`, longDate(today), RoundBtn('save', 'גיבוי', openBackup)),
    Card(
      'היום ביומן',
      'lime',
      todayEvents.length ? h('div', { class: 'list' }, todayEvents.map((e) => EventRow(e))) : Empty('היום פנוי ביומן', 'אפשר להוסיף משהו נעים'),
      () => go('calendar'),
      todayEvents.length || null,
    ),
    Card(
      'לעשות היום',
      'lilac',
      dueToday.length ? h('div', { class: 'list' }, dueToday.map(ItemRow)) : Empty('אין משהו שחייב לקרות היום', 'משימות עם תאריך יופיעו כאן'),
      () => go('tasks'),
      dueToday.length || null,
    ),
    urgent.length > 0 && Card('דחוף', 'white', h('div', { class: 'list' }, urgent.map(ItemRow)), null, urgent.length),
    (nextEvents.length > 0 || soonTasks.length > 0) &&
      Card(
        'בשבוע הקרוב',
        'white',
        h('div', { class: 'list' }, nextEvents.map((e) => EventRow(e, { withDay: true })), soonTasks.map(ItemRow)),
      ),
  );
}

// ---------- Tasks ----------
const TASK_FILTERS = [
  ['open', 'הכל'],
  ['today', 'היום'],
  ['upcoming', 'בקרוב'],
  ['late', 'באיחור'],
  ['avoiding', 'דוחה'],
  ['done', 'הושלמו'],
];

export function TasksView({ today, ui, set }) {
  const f = ui.taskFilter || 'open';
  const all = items('task');
  const open = all.filter((t) => !t.done);
  const pick = {
    open: () => open,
    today: () => open.filter((t) => t.due === today),
    upcoming: () => open.filter((t) => t.due && t.due > today),
    late: () => open.filter((t) => t.due && t.due < today),
    avoiding: () => open.filter((t) => t.avoiding),
    done: () => all.filter((t) => t.done).sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0)),
  }[f];
  const list = f === 'done' ? pick() : pick().sort(byPriority);
  const empty = {
    open: ['אין משימות פתוחות', 'כתבי למעלה מה צריך לעשות'],
    today: ['אין משימות להיום', 'יום רגוע'],
    upcoming: ['אין משימות עם תאריך קדימה', null],
    late: ['שום דבר לא באיחור', 'יופי'],
    avoiding: ['אין משימות שאת דוחה', 'אפשר לסמן "דוחה את זה" בתוך משימה'],
    done: ['עוד לא סומנו משימות', null],
  }[f];
  return h(
    'section',
    { class: 'page' },
    PageHead('משימות', `${open.length} פתוחות`, RoundBtn('plus', 'משימה חדשה', () => openNew('task'), 'dark')),
    h('div', { class: 'chips scroll-x' }, TASK_FILTERS.map(([k, label]) => h('button', { class: `chip${k === f ? ' on' : ''}`, onclick: () => set({ taskFilter: k }) }, label))),
    h(
      'section',
      { class: 'card lilac' },
      f === 'open' && AddRow('להוסיף משימה…', (title) => addItem({ kind: 'task', title }), 'add-task'),
      list.length ? h('div', { class: 'list' }, list.map(ItemRow)) : Empty(...empty),
    ),
  );
}

// ---------- Shopping ----------
export function ShopView() {
  const all = items('shop');
  const bought = all.filter((t) => t.done);
  return h(
    'section',
    { class: 'page' },
    PageHead('קניות', `${all.length - bought.length} לקנות`, RoundBtn('plus', 'קנייה חדשה', () => openNew('shop'), 'dark')),
    SHOP_ORDER.map((k, i) => {
      const list = all.filter((t) => t.list === k && !t.done).sort(byPriority);
      return h(
        'section',
        { class: `card ${['lime', 'lilac', 'white'][i]}` },
        h('div', { class: 'card-head' }, h('div', {}, h('h2', { class: 'card-title' }, SHOP_LISTS[k].label, list.length > 0 && h('span', { class: 'count' }, list.length)), h('p', { class: 'card-sub' }, SHOP_LISTS[k].hint))),
        h('div', { class: 'list' }, list.map(ItemRow)),
        AddRow('להוסיף…', (title) => addItem({ kind: 'shop', title, list: k }), `add-shop-${k}`),
      );
    }),
    bought.length > 0 &&
      h(
        'details',
        { class: 'card white bought' },
        h('summary', { class: 'card-title' }, `נקנו (${bought.length})`),
        h('div', { class: 'list' }, bought.map(ItemRow)),
        h('button', { class: 'link-btn', onclick: clearBought }, 'לנקות את מה שנקנה'),
      ),
  );
}

// ---------- Ideas & dreams ----------
export function IdeasView({ ui, set }) {
  const tab = ui.ideasTab || 'idea';
  const list = items(tab).filter((t) => !t.done);
  return h(
    'section',
    { class: 'page' },
    PageHead(tab === 'idea' ? 'רעיונות' : 'חלומות', tab === 'idea' ? 'דברים לשמור, בלי להתחייב' : 'מה הייתי רוצה, מתישהו', RoundBtn('plus', tab === 'idea' ? 'רעיון חדש' : 'חלום חדש', () => openNew(tab), 'dark')),
    Segmented([['idea', 'רעיונות'], ['dream', 'חלומות']], tab, (v) => set({ ideasTab: v })),
    h(
      'div',
      { class: 'tiles' },
      list.map((t) =>
        h(
          'button',
          { class: `tile ${tab === 'idea' ? `st-${t.status}` : 'dream'}`, onclick: () => openItem(t.id) },
          h('span', { class: 'tile-icon' }, icon(tab === 'idea' ? 'bulb' : 'arrow', 18)),
          h('span', { class: 'tile-title', dir: 'auto' }, t.title),
          tab === 'idea' && h('span', { class: 'tile-status' }, IDEA_STATUS[t.status]),
          t.notes && h('span', { class: 'tile-notes', dir: 'auto' }, t.notes),
        ),
      ),
      h('div', { class: 'tile add-tile' }, AddRow(tab === 'idea' ? 'רעיון חדש…' : 'חלום חדש…', (title) => addItem({ kind: tab, title }), `add-${tab}`)),
    ),
    list.length === 0 && Empty(tab === 'idea' ? 'עוד אין רעיונות' : 'עוד אין חלומות', tab === 'idea' ? 'כל רעיון קטן נחשב' : 'מותר לחלום בגדול'),
  );
}
