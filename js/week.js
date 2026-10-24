import { h } from './dom.js';
import { getState } from './store.js';
import { weekDays, dow, fromStr, nowHM } from './dates.js';
import { TYPES } from './types.js';
import { openTaskEditor } from './editor.js';
import { openQuickAdd } from './quickAdd.js';
import { dueRoutines, openRoutineSheet } from './routinesView.js';
import { openSuggestionSheet } from './suggest.js';
import { pad } from './util.js';

// Week grid like Google Calendar: Sunday on the left, hours down the side.
export const START_HOUR = 7;
export const END_HOUR = 24;
export const HOUR_PX = 44;
const DAY_LETTERS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];

const toMin = (t) => {
  const [hh, mm] = t.split(':').map(Number);
  return hh * 60 + mm;
};
const clampMin = (m) => Math.max(START_HOUR * 60, Math.min(END_HOUR * 60, m));
const topPx = (m) => ((clampMin(m) - START_HOUR * 60) / 60) * HOUR_PX;

export function WeekView(ctx) {
  const days = weekDays(ctx.weekStart);
  const el = h(
    'div',
    { class: 'cal', dir: 'ltr' },
    h('div', { class: 'cal-head' }, h('div'), days.map((d) => DayHead(d, ctx.today))),
    h('div', { class: 'cal-allday' }, h('div', { class: 'cal-gutter-label' }, 'כל היום'), days.map((d) => AllDayCell(d, ctx))),
    h('div', { class: 'cal-body', style: { height: `${(END_HOUR - START_HOUR) * HOUR_PX}px` } }, Gutter(), days.map((d) => DayColumn(d, ctx))),
  );
  addSwipe(el, ctx);
  return el;
}

function DayHead(day, today) {
  return h(
    'button',
    { class: `cal-dayhead${day === today ? ' today' : ''}${day < today ? ' past' : ''}`, onclick: () => openQuickAdd({ date: day }) },
    h('span', { class: 'cal-dayname' }, DAY_LETTERS[dow(day)]),
    h('span', { class: 'cal-daynum' }, fromStr(day).getDate()),
  );
}

function AllDayCell(day, ctx) {
  const tasks = getState().tasks.filter((t) => t.date === day && !t.time);
  const events = ctx.events.filter((e) => e.date === day && !e.time);
  return h(
    'div',
    { class: `cal-allday-cell${day < ctx.today ? ' past' : ''}` },
    events.map((e) => h('div', { class: 'chip-ev', style: { '--c': e.color || '#c9c2b8' }, dir: 'auto' }, e.title)),
    tasks.map((t) =>
      h(
        'button',
        { class: `chip-task${t.done ? ' done' : ''}`, style: { '--c': TYPES[t.type].color }, dir: 'auto', onclick: () => openTaskEditor(t.id) },
        t.title,
      ),
    ),
    day === ctx.today &&
      dueRoutines(day).map((r) =>
        h('button', { class: 'chip-nudge', dir: 'auto', 'aria-label': `אולי היום: ${r.title}`, onclick: () => openRoutineSheet(r.id) }, `${r.emoji} ${r.title}?`),
      ),
  );
}

function Gutter() {
  const labels = [];
  for (let hr = START_HOUR + 1; hr < END_HOUR; hr++) {
    labels.push(h('span', { class: 'cal-hour', style: { top: `${(hr - START_HOUR) * HOUR_PX}px` } }, `${pad(hr)}:00`));
  }
  return h('div', { class: 'cal-gutter' }, labels);
}

function DayColumn(day, ctx) {
  const blocks = [
    ...ctx.events
      .filter((e) => e.date === day && e.time)
      .map((e) => ({ s: toMin(e.time), e: e.end && e.end > e.time ? toMin(e.end) : toMin(e.time) + 60, ev: e })),
    ...getState()
      .tasks.filter((t) => t.date === day && t.time)
      .map((t) => ({ s: toMin(t.time), e: toMin(t.time) + (t.duration || 60), task: t })),
  ];
  layoutLanes(blocks);
  const col = h(
    'div',
    {
      class: `cal-col${day === ctx.today ? ' today' : ''}${day < ctx.today ? ' past' : ''}`,
      onclick: (e) => {
        if (e.target !== col) return;
        const hour = Math.floor(e.offsetY / HOUR_PX) + START_HOUR;
        openQuickAdd({ date: day, time: `${pad(Math.min(hour, 23))}:00` });
      },
    },
    blocks.map(Block),
    ctx.suggestion?.date === day && SuggestionBlock(ctx.suggestion, ctx),
    day === ctx.today && h('div', { class: 'cal-now', style: { top: `${topPx(toMin(nowHM()))}px` } }),
  );
  return col;
}

function Block(b) {
  const height = Math.max(topPx(b.e) - topPx(b.s), 20);
  const style = {
    top: `${topPx(b.s)}px`,
    height: `${height - 2}px`,
    left: `calc(${(b.lane / b.lanes) * 100}% + 1px)`,
    width: `calc(${100 / b.lanes}% - 2px)`,
  };
  if (b.ev) {
    return h(
      'div',
      { class: 'cal-block ev', style: { ...style, '--c': b.ev.color || '#c9c2b8' }, dir: 'auto', title: b.ev.title },
      h('span', { class: 'cal-block-title' }, b.ev.title),
      height > 34 && h('span', { class: 'cal-block-time' }, b.ev.time),
    );
  }
  const t = b.task;
  return h(
    'button',
    { class: `cal-block task${t.done ? ' done' : ''}`, style: { ...style, '--c': TYPES[t.type].color }, dir: 'auto', onclick: () => openTaskEditor(t.id) },
    // No emoji in narrow blocks: the color already says the type.
    h('span', { class: 'cal-block-title' }, t.title),
    height > 34 && h('span', { class: 'cal-block-time' }, t.time),
  );
}

// A dashed, quiet block where there's free time; tapping it asks gently.
function SuggestionBlock(sg, ctx) {
  const s = toMin(sg.start);
  return h(
    'button',
    {
      class: 'cal-block ghost',
      style: { top: `${topPx(s)}px`, height: `${topPx(toMin(sg.end)) - topPx(s) - 2}px`, left: '1px', width: 'calc(100% - 2px)' },
      'aria-label': `זמן פנוי: אולי ${sg.task.title}?`,
      onclick: () => openSuggestionSheet(sg, ctx.onSkip),
    },
    h('span', { class: 'cal-block-title' }, '✨'),
    h('span', { class: 'cal-block-time' }, 'פנוי'),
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
