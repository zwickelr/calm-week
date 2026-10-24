import { h } from './dom.js';
import { getState } from './store.js';
import { weekDays, HEB_DAYS, dow, shortDate } from './dates.js';
import { TYPES } from './types.js';
import { setDone, routineDone } from './actions.js';
import { openTaskEditor } from './editor.js';
import { openQuickAdd } from './quickAdd.js';
import { dueRoutines } from './routinesView.js';
import { acceptSuggestion, dismissSuggestion } from './suggest.js';

export function WeekView(ctx) {
  return h('div', { class: 'week' }, weekDays(ctx.weekStart).map((d) => DayRow(d, ctx)));
}

function DayRow(day, ctx) {
  const { today, events, suggestion } = ctx;
  const tasks = getState().tasks.filter((t) => t.date === day);
  const items = [
    ...events.filter((e) => e.date === day).map((e) => ({ time: e.time, el: () => EventItem(e) })),
    ...tasks.map((t) => ({ time: t.time, el: () => TaskItem(t) })),
  ].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const isToday = day === today;
  return h(
    'section',
    { class: `day${isToday ? ' today' : ''}${day < today ? ' past' : ''}${items.length ? '' : ' empty'}` },
    h(
      'button',
      { class: 'day-head', onclick: () => openQuickAdd({ date: day }), 'aria-label': `הוספה ליום ${HEB_DAYS[dow(day)]}` },
      h('span', { class: 'day-name' }, isToday ? 'היום' : HEB_DAYS[dow(day)]),
      h('span', { class: 'day-date' }, shortDate(day)),
    ),
    h(
      'div',
      { class: 'day-items' },
      items.map((i) => i.el()),
      isToday && dueRoutines(today).map(RoutineNudge),
      suggestion?.date === day && SuggestionCard(suggestion, ctx),
    ),
  );
}

function TaskItem(t) {
  const type = TYPES[t.type];
  return h(
    'div',
    { class: `item task${t.done ? ' done' : ''}`, style: { '--c': type.color } },
    h('button', { class: 'check', 'aria-label': t.done ? 'להחזיר' : 'עשיתי', onclick: () => setDone(t.id, !t.done) }, t.done ? '✓' : ''),
    h(
      'button',
      { class: 'item-main', onclick: () => openTaskEditor(t.id) },
      h('span', { class: 'item-title' }, `${type.emoji} ${t.title}`),
      t.time && h('span', { class: 'item-time' }, t.time),
    ),
  );
}

function EventItem(e) {
  return h(
    'div',
    { class: 'item event' },
    h('span', { class: 'ev-bar', style: { '--c': e.color || '#c9c2b8' } }),
    h('span', { class: 'item-title' }, e.title),
    e.time && h('span', { class: 'item-time' }, e.time),
  );
}

function RoutineNudge(r) {
  return h(
    'div',
    { class: 'item nudge' },
    h('span', { class: 'item-title' }, `אולי היום: ${r.emoji} ${r.title}?`),
    h('button', { class: 'mini', onclick: () => routineDone(r.id) }, 'עשיתי'),
  );
}

function SuggestionCard(sg, ctx) {
  const type = TYPES[sg.task.type];
  return h(
    'div',
    { class: 'ghost' },
    h('div', { class: 'ghost-text' }, `פנוי ${sg.label}. אולי ${type.emoji} ${sg.task.title}?`),
    h(
      'div',
      { class: 'ghost-actions' },
      h('button', { class: 'mini on', onclick: () => acceptSuggestion(sg) }, 'יאללה'),
      h('button', { class: 'mini', onclick: ctx.onSkip }, 'משהו אחר'),
      h('button', { class: 'mini', 'aria-label': 'לא עכשיו', onclick: () => dismissSuggestion(sg) }, '✕'),
    ),
  );
}
