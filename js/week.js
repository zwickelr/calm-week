import { h } from './dom.js';
import { weekDays, dow, fromStr, nowHM } from './dates.js';
import { openEventEditor } from './eventEditor.js';
import { textOn } from './colors.js';
import { pad } from './util.js';

// Week grid like Google Calendar: Sunday on the left, hours down the side.
// The whole day (00–24) sits in a short window that scrolls on its own.
export const START_HOUR = 0;
export const END_HOUR = 24;
export const HOUR_PX = 28;
const DAY_LETTERS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

// The window keeps its scroll across re-renders; it first opens an hour before now.
let scrollTop = null;

const toMin = (t) => {
  const [hh, mm] = t.split(':').map(Number);
  return hh * 60 + mm;
};
const clampMin = (m) => Math.max(START_HOUR * 60, Math.min(END_HOUR * 60, m));
const topPx = (m) => ((clampMin(m) - START_HOUR * 60) / 60) * HOUR_PX;

export function WeekView(ctx) {
  const days = weekDays(ctx.weekStart);
  const scroller = h(
    'div',
    { class: 'cal-scroll', onscroll: (e) => (scrollTop = e.target.scrollTop) },
    h('div', { class: 'cal-body', style: { height: `${(END_HOUR - START_HOUR) * HOUR_PX}px`, '--hour': `${HOUR_PX}px` } }, Gutter(), days.map((d) => DayColumn(d, ctx))),
  );
  const el = h(
    'div',
    { class: 'cal', dir: 'ltr' },
    h('div', { class: 'cal-head' }, h('div'), days.map((d) => DayHead(d, ctx.today))),
    h('div', { class: 'cal-allday' }, h('div', { class: 'cal-gutter-label' }, 'כל היום'), days.map((d) => AllDayCell(d, ctx))),
    scroller,
  );
  addSwipe(el, ctx);
  return el;
}

// Call once the view is on screen, so the scroll position can be set.
export function restoreScroll() {
  const s = document.querySelector('.cal-scroll');
  if (!s) return;
  if (scrollTop == null) scrollTop = Math.max(0, (Number(nowHM().slice(0, 2)) - 1 - START_HOUR) * HOUR_PX);
  s.scrollTop = scrollTop;
}

function DayHead(day, today) {
  return h(
    'button',
    { class: `cal-dayhead${day === today ? ' today' : ''}${day < today ? ' past' : ''}`, onclick: () => openEventEditor({ date: day }) },
    h('span', { class: 'cal-dayname' }, DAY_LETTERS[dow(day)]),
    h('span', { class: 'cal-daynum' }, fromStr(day).getDate()),
  );
}

const colors = (ev) => ({ '--c': ev.color, '--t': textOn(ev.color) });

function AllDayCell(day, ctx) {
  const cell = h(
    'div',
    {
      class: `cal-allday-cell${day < ctx.today ? ' past' : ''}`,
      onclick: (e) => e.target === cell && openEventEditor({ date: day }),
    },
    ctx.events
      .filter((e) => e.date === day && !e.time)
      .map((e) => h('button', { class: 'chip-ev', style: colors(e), dir: 'auto', onclick: () => openEventEditor(e) }, e.title)),
  );
  return cell;
}

function Gutter() {
  const labels = [];
  for (let hr = START_HOUR + 1; hr < END_HOUR; hr++) {
    labels.push(h('span', { class: 'cal-hour', style: { top: `${(hr - START_HOUR) * HOUR_PX}px` } }, `${pad(hr)}:00`));
  }
  return h('div', { class: 'cal-gutter' }, labels);
}

function DayColumn(day, ctx) {
  const blocks = ctx.events
    .filter((e) => e.date === day && e.time)
    .map((e) => ({ s: toMin(e.time), e: e.end && e.end > e.time ? toMin(e.end) : Math.min(toMin(e.time) + 60, 24 * 60), ev: e }));
  layoutLanes(blocks);
  const col = h(
    'div',
    {
      class: `cal-col${day === ctx.today ? ' today' : ''}${day < ctx.today ? ' past' : ''}`,
      onclick: (e) => {
        if (e.target !== col) return;
        // Snap to the half hour that was tapped.
        const half = Math.floor(e.offsetY / (HOUR_PX / 2));
        const m = Math.min(START_HOUR * 60 + half * 30, 23 * 60);
        openEventEditor({ date: day, time: `${pad(Math.floor(m / 60))}:${pad(m % 60)}` });
      },
    },
    blocks.map(Block),
    day === ctx.today && h('div', { class: 'cal-now', style: { top: `${topPx(toMin(nowHM()))}px` } }),
  );
  return col;
}

function Block(b) {
  const height = Math.max(topPx(b.e) - topPx(b.s), 16);
  return h(
    'button',
    {
      class: 'cal-block',
      style: {
        top: `${topPx(b.s)}px`,
        height: `${height - 2}px`,
        left: `calc(${(b.lane / b.lanes) * 100}% + 1px)`,
        width: `calc(${100 / b.lanes}% - 2px)`,
        ...colors(b.ev),
      },
      dir: 'auto',
      title: b.ev.title,
      onclick: () => openEventEditor(b.ev),
    },
    h('span', { class: 'cal-block-title' }, b.ev.title),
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

// Swipe left for the next week, right for the previous one, like Google Calendar.
function addSwipe(el, ctx) {
  let x0 = null;
  let y0 = null;
  el.addEventListener('touchstart', (e) => {
    x0 = e.touches[0].clientX;
    y0 = e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) ctx.onWeek(dx < 0 ? 7 : -7);
  });
}
