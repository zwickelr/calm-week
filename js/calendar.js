import { h } from './dom.js';
import { getState } from './store.js';
import { addDays, startOfWeek, startOfMonth, addMonths, monthLabel, rangeLabel, weekDays, dow, fromStr, nowHM } from './dates.js';
import { occurrences } from './recur.js';
import { CATEGORIES, CATEGORY_ORDER, categoryColor, textOn } from './model.js';
import { PageHead, Segmented, RoundBtn } from './ui.js';
import { openNew, openEvent } from './editors.js';
import { pad } from './util.js';

// Calendar: 3 days, a week (Sunday left, like Google Calendar) or a month.
// The hours sit in a short window that scrolls on its own and opens an hour before now.
const HOUR_PX = 30;
const DAY_LETTERS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
let scrollTop = null;

const toMin = (t) => {
  const [hh, mm] = t.split(':').map(Number);
  return hh * 60 + mm;
};
const topPx = (m) => (Math.max(0, Math.min(1440, m)) / 60) * HOUR_PX;

const colors = (ev) => {
  const c = categoryColor(ev.category);
  return { '--c': c, '--t': textOn(c) };
};

function visible(filter) {
  const all = getState().events;
  return filter ? all.filter((e) => e.category === filter) : all;
}

export function CalendarView({ today, cal, setCal }) {
  const { mode, anchor, filter } = cal;
  const days = mode === '3day' ? 3 : 7;
  const start = mode === 'week' ? startOfWeek(anchor) : mode === 'month' ? startOfMonth(anchor) : anchor;
  const step = (n) => setCal({ anchor: mode === 'month' ? addMonths(anchor, n) : addDays(start, n * days) });
  const title = mode === 'month' ? monthLabel(start) : rangeLabel(start, days);

  const nav = h(
    'div',
    { class: 'head-actions', dir: 'ltr' },
    RoundBtn('back', mode === 'month' ? 'חודש קודם' : 'אחורה', () => step(-1)),
    RoundBtn('next', mode === 'month' ? 'חודש הבא' : 'קדימה', () => step(1)),
  );

  const el = h(
    'section',
    { class: 'page cal-page' },
    PageHead(title, null, nav),
    h(
      'div',
      { class: 'cal-tools' },
      Segmented([['3day', '3 ימים'], ['week', 'שבוע'], ['month', 'חודש']], mode, (m) => setCal({ mode: m, anchor: m === '3day' ? today : anchor })),
      h('button', { class: 'chip', onclick: () => setCal({ anchor: today }) }, 'היום'),
    ),
    h(
      'div',
      { class: 'chips scroll-x', role: 'group', 'aria-label': 'סינון לפי קטגוריה' },
      CATEGORY_ORDER.map((c) =>
        h(
          'button',
          {
            class: `chip cat${filter === c ? ' on' : ''}`,
            style: { '--c': CATEGORIES[c].color, '--t': textOn(CATEGORIES[c].color) },
            'aria-pressed': String(filter === c),
            onclick: () => setCal({ filter: filter === c ? null : c }),
          },
          h('span', { class: 'cat-dot' }),
          CATEGORIES[c].label,
        ),
      ),
    ),
    mode === 'month' ? MonthGrid(start, today, filter, setCal) : TimeGrid(start, days, today, filter),
  );
  addSwipe(el, step);
  return el;
}

export function restoreScroll() {
  const s = document.querySelector('.cal-scroll');
  if (!s) return;
  if (scrollTop == null) scrollTop = Math.max(0, (Number(nowHM().slice(0, 2)) - 1) * HOUR_PX);
  s.scrollTop = scrollTop;
}

function TimeGrid(start, n, today, filter) {
  const days = Array.from({ length: n }, (_, i) => addDays(start, i));
  const occ = occurrences(visible(filter), start, addDays(start, n));
  const cols = `var(--gutter) repeat(${n}, minmax(0, 1fr))`;
  return h(
    'div',
    { class: `cal card-white n${n}`, dir: 'ltr' },
    h('div', { class: 'cal-head', style: { 'grid-template-columns': cols } }, h('div'), days.map((d) => DayHead(d, today))),
    h(
      'div',
      { class: 'cal-allday', style: { 'grid-template-columns': cols } },
      h('div', { class: 'cal-gutter-label' }, 'כל היום'),
      days.map((d) => AllDayCell(d, today, occ.filter((e) => e.date === d && !e.time))),
    ),
    h(
      'div',
      { class: 'cal-scroll', onscroll: (e) => (scrollTop = e.target.scrollTop) },
      h(
        'div',
        { class: 'cal-body', style: { height: `${24 * HOUR_PX}px`, '--hour': `${HOUR_PX}px`, 'grid-template-columns': cols } },
        Gutter(),
        days.map((d) => DayColumn(d, today, occ.filter((e) => e.date === d && e.time))),
      ),
    ),
  );
}

function DayHead(day, today) {
  return h(
    'button',
    { class: `cal-dayhead${day === today ? ' today' : ''}${day < today ? ' past' : ''}`, 'aria-label': `אירוע חדש ב-${fromStr(day).getDate()}`, onclick: () => openNew('event', { event: { date: day } }) },
    h('span', { class: 'cal-dayname' }, DAY_LETTERS[dow(day)]),
    h('span', { class: 'cal-daynum' }, fromStr(day).getDate()),
  );
}

function AllDayCell(day, today, list) {
  const cell = h(
    'div',
    { class: `cal-allday-cell${day < today ? ' past' : ''}`, onclick: (e) => e.target === cell && openNew('event', { event: { date: day } }) },
    list.map((e) => h('button', { class: 'chip-ev', style: colors(e), dir: 'auto', onclick: () => openEvent(e.id, e.date) }, e.title)),
  );
  return cell;
}

function Gutter() {
  const labels = [];
  for (let hr = 1; hr < 24; hr++) labels.push(h('span', { class: 'cal-hour', style: { top: `${hr * HOUR_PX}px` } }, `${pad(hr)}:00`));
  return h('div', { class: 'cal-gutter' }, labels);
}

function DayColumn(day, today, list) {
  const blocks = list.map((e) => ({ s: toMin(e.time), e: e.end && e.end > e.time ? toMin(e.end) : Math.min(toMin(e.time) + 60, 1440), ev: e }));
  layoutLanes(blocks);
  const col = h(
    'div',
    {
      class: `cal-col${day === today ? ' today' : ''}${day < today ? ' past' : ''}`,
      onclick: (e) => {
        if (e.target !== col) return;
        const m = Math.min(Math.floor(e.offsetY / (HOUR_PX / 2)) * 30, 23 * 60);
        openNew('event', { event: { date: day, time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}` } });
      },
    },
    blocks.map((b) =>
      h(
        'button',
        {
          class: `cal-block${b.ev.repeat !== 'none' ? ' repeats' : ''}`,
          style: {
            top: `${topPx(b.s)}px`,
            height: `${Math.max(topPx(b.e) - topPx(b.s), 16) - 2}px`,
            left: `calc(${(b.lane / b.lanes) * 100}% + 1px)`,
            width: `calc(${100 / b.lanes}% - 2px)`,
            ...colors(b.ev),
          },
          dir: 'auto',
          title: b.ev.title,
          onclick: () => openEvent(b.ev.id, b.ev.date),
        },
        h('span', { class: 'cal-block-title' }, b.ev.title),
      ),
    ),
    day === today && h('div', { class: 'cal-now', style: { top: `${topPx(toMin(nowHM()))}px` } }),
  );
  return col;
}

function MonthGrid(monthStart, today, filter, setCal) {
  const gridStart = startOfWeek(monthStart);
  const nextMonth = addMonths(monthStart, 1);
  const weeks = Math.ceil((dow(monthStart) + (fromStr(addDays(nextMonth, -1)).getDate())) / 7);
  const end = addDays(gridStart, weeks * 7);
  const occ = occurrences(visible(filter), gridStart, end);
  const cells = [];
  for (let d = gridStart; d < end; d = addDays(d, 1)) {
    const list = occ.filter((e) => e.date === d).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''));
    const out = d < monthStart || d >= nextMonth;
    cells.push(
      h(
        'button',
        {
          class: `m-cell${d === today ? ' today' : ''}${out ? ' out' : ''}`,
          'aria-label': `${fromStr(d).getDate()}: ${list.length} אירועים`,
          onclick: () => setCal({ mode: '3day', anchor: d }),
        },
        h('span', { class: 'm-num' }, fromStr(d).getDate()),
        list.slice(0, 3).map((e) => h('span', { class: 'm-ev', style: colors(e), dir: 'auto' }, e.title)),
        list.length > 3 && h('span', { class: 'm-more' }, `+${list.length - 3}`),
      ),
    );
  }
  return h(
    'div',
    { class: 'month card-white', dir: 'ltr' },
    h('div', { class: 'm-head' }, weekDays(gridStart).map((d) => h('span', {}, DAY_LETTERS[dow(d)]))),
    h('div', { class: 'm-grid' }, cells),
  );
}

// Side-by-side lanes for overlapping blocks, like a real calendar.
function layoutLanes(items) {
  items.sort((a, b) => a.s - b.s || b.e - a.e);
  let cluster = [];
  let clusterEnd = -1;
  const flush = () => {
    const lanes = [];
    for (const it of cluster) {
      let i = lanes.findIndex((end) => end <= it.s);
      if (i < 0) i = lanes.push(0) - 1;
      lanes[i] = it.e;
      it.lane = i;
    }
    for (const it of cluster) it.lanes = lanes.length;
    cluster = [];
  };
  for (const it of items) {
    if (cluster.length && it.s >= clusterEnd) flush();
    if (!cluster.length) clusterEnd = it.e;
    cluster.push(it);
    clusterEnd = Math.max(clusterEnd, it.e);
  }
  if (cluster.length) flush();
}

// Swipe left for later, right for earlier, like Google Calendar.
function addSwipe(el, step) {
  let x0 = null;
  let y0 = null;
  el.addEventListener('touchstart', (e) => {
    if (e.target.closest('.scroll-x')) return;
    x0 = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  });
}
