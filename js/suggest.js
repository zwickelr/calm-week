import { h, fill } from './dom.js';
import { weekDays, dow, nowHM, HEB_DAYS } from './dates.js';
import { SUGGEST_TYPES, TYPES } from './types.js';
import { editTask, prefs, setPref } from './actions.js';
import { openSheet, toast } from './sheet.js';

// Gentle windows worth filling: weekday evenings, weekend late mornings and afternoons.
const WINDOWS = {
  weekday: [['18:00', '21:00', 'בערב']],
  weekend: [
    ['10:00', '13:00', 'בבוקר'],
    ['16:00', '19:00', 'אחר הצהריים'],
  ],
};
const MAX_PER_WEEK = 2;

const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

function busy(day, start, end, tasks, events) {
  const timed = [
    ...tasks.filter((t) => t.date === day && t.time).map((t) => [t.time, addHour(t.time)]),
    ...events.filter((e) => e.date === day && e.time).map((e) => [e.time, e.end || addHour(e.time)]),
  ];
  return timed.some(([s, e]) => overlaps(start, end, s, e));
}

function addHour(t) {
  const [h, m] = t.split(':').map(Number);
  return `${String(Math.min(h + 1, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

// One quiet suggestion at a time, never more than two accepted per week.
export function findSuggestion(state, events, weekStart, today, skip) {
  if ((state.prefs.accepted?.[weekStart] ?? 0) >= MAX_PER_WEEK) return null;
  const pool = state.tasks.filter((t) => !t.done && !t.date && SUGGEST_TYPES.includes(t.type));
  if (!pool.length) return null;
  const dismissed = state.prefs.dismissed ?? {};
  for (const day of weekDays(weekStart)) {
    if (day < today) continue;
    const weekend = dow(day) === 5 || dow(day) === 6;
    for (const [start, end, label] of weekend ? WINDOWS.weekend : WINDOWS.weekday) {
      const key = `${day}|${start}`;
      if (dismissed[key]) continue;
      if (day === today && nowHM() >= start) continue;
      if (busy(day, start, end, state.tasks, events)) continue;
      const task = pool[(hash(key) + skip) % pool.length];
      return { key, date: day, start, end, label, task, weekStart };
    }
  }
  return null;
}

export function acceptSuggestion(sg) {
  const accepted = { ...(prefs().accepted ?? {}) };
  accepted[sg.weekStart] = (accepted[sg.weekStart] ?? 0) + 1;
  setPref('accepted', accepted);
  editTask(sg.task.id, { date: sg.date, time: sg.start });
  toast('נכנס ליומן 🌿');
}

export function dismissSuggestion(sg) {
  setPref('dismissed', { ...(prefs().dismissed ?? {}), [sg.key]: 1 });
}

// nextSuggestion() advances to another idea and returns it (or null).
export function openSuggestionSheet(first, nextSuggestion) {
  let sg = first;
  openSheet((close) => {
    const body = h('div', { class: 'sheet-body' });
    const paint = () => {
      if (!sg) return close();
      const type = TYPES[sg.task.type];
      fill(
        body,
        h('div', { class: 'soft small' }, `${HEB_DAYS[dow(sg.date)]} ${sg.label} · ${sg.start}–${sg.end}`),
        h('h2', { class: 'sheet-title' }, `יש פה זמן פנוי. אולי ${type.emoji} ${sg.task.title}?`),
        h(
          'div',
          { class: 'row actions' },
          h(
            'button',
            {
              class: 'btn',
              onclick: () => {
                acceptSuggestion(sg);
                close();
              },
            },
            'יאללה',
          ),
          h(
            'button',
            {
              class: 'btn soft-btn',
              onclick: () => {
                sg = nextSuggestion();
                paint();
              },
            },
            'משהו אחר',
          ),
          h(
            'button',
            {
              class: 'btn quiet',
              onclick: () => {
                dismissSuggestion(sg);
                close();
              },
            },
            'לא עכשיו',
          ),
        ),
      );
    };
    paint();
    return body;
  });
}
