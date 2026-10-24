import { h } from './dom.js';
import { getState, routineById } from './store.js';
import { daysBetween, todayStr } from './dates.js';
import { agoLabel, everyLabel } from './util.js';
import { addRoutine, editRoutine, removeRoutine, routineDone } from './actions.js';
import { openSheet } from './sheet.js';

export const daysSince = (r, today) => (r.lastDone ? daysBetween(r.lastDone, today) : null);

export const dueRoutines = (today) =>
  getState().routines.filter((r) => (daysSince(r, today) ?? r.everyDays) >= r.everyDays);

export function RoutinesView({ today }) {
  return h(
    'section',
    { class: 'block' },
    h('h2', { class: 'block-title' }, '🔁 שגרות'),
    h(
      'div',
      { class: 'routines' },
      getState().routines.map((r) => RoutineTile(r, today)),
      h(
        'button',
        { class: 'routine add', onclick: () => openRoutineSheet(null) },
        Ring(0, '+'),
        h('span', { class: 'routine-name' }, 'שגרה חדשה'),
      ),
    ),
  );
}

function RoutineTile(r, today) {
  const since = daysSince(r, today);
  const frac = Math.min(1, (since ?? r.everyDays) / r.everyDays);
  return h(
    'button',
    { class: `routine${frac >= 1 ? ' due' : ''}`, onclick: () => openRoutineSheet(r.id) },
    Ring(frac, r.emoji),
    h('span', { class: 'routine-name' }, r.title),
    h('span', { class: 'routine-when' }, agoLabel(since)),
  );
}

// The ring fills slowly as the routine comes around again. No numbers, no "late".
function Ring(frac, center) {
  const R = 24;
  const C = 2 * Math.PI * R;
  const wrap = h('span', { class: 'ring' });
  wrap.innerHTML = `<svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true"><circle cx="28" cy="28" r="${R}" class="ring-bg"/><circle cx="28" cy="28" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 28 28)"/></svg>`;
  wrap.append(h('span', { class: 'ring-c' }, center));
  return wrap;
}

export function openRoutineSheet(id) {
  const r = id ? routineById(id) : null;
  const draft = r ? { ...r } : { title: '', emoji: '🔁', everyDays: 7 };
  openSheet((close) => {
    const every = h('span', { class: 'stepper-value' }, everyLabel(draft.everyDays));
    const step = (d) => {
      draft.everyDays = Math.max(1, Math.min(60, draft.everyDays + d));
      every.textContent = everyLabel(draft.everyDays);
    };
    const save = () => {
      const title = draft.title.trim();
      if (!title) return;
      const fields = { title, emoji: draft.emoji.trim() || '🔁', everyDays: draft.everyDays };
      if (r) editRoutine(r.id, fields);
      else addRoutine(fields);
      close();
    };
    return h(
      'div',
      { class: 'sheet-body' },
      r &&
        h(
          'button',
          {
            class: 'btn big-done',
            onclick: () => {
              routineDone(r.id);
              close();
            },
          },
          `${r.emoji} עשיתי עכשיו`,
        ),
      r && h('p', { class: 'soft center' }, `בפעם האחרונה: ${agoLabel(daysSince(r, todayStr()))}`),
      h(
        'div',
        { class: 'row' },
        h('input', {
          class: 'field emoji',
          value: draft.emoji,
          'aria-label': 'אימוג׳י',
          oninput: (e) => (draft.emoji = e.target.value),
        }),
        h('input', {
          class: 'field',
          value: draft.title,
          placeholder: 'למשל: להשקות עציצים',
          'aria-label': 'שם השגרה',
          oninput: (e) => (draft.title = e.target.value),
        }),
      ),
      h(
        'div',
        { class: 'stepper' },
        h('button', { class: 'mini', 'aria-label': 'פחות', onclick: () => step(-1) }, '−'),
        every,
        h('button', { class: 'mini', 'aria-label': 'יותר', onclick: () => step(1) }, '+'),
      ),
      h(
        'div',
        { class: 'row actions' },
        h('button', { class: 'btn', onclick: save }, r ? 'שמירה' : 'הוספה'),
        r &&
          h(
            'button',
            {
              class: 'btn quiet',
              onclick: () => {
                removeRoutine(r.id);
                close();
              },
            },
            'מחיקה',
          ),
      ),
    );
  });
}
