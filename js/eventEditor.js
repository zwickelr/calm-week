import { h, fill } from './dom.js';
import { openSheet, toast } from './sheet.js';
import { COLORS, COLOR_IDS, COLOR_MEANING, textOn } from './colors.js';
import { saveEvent, deleteEvent } from './events.js';
import { pad } from './util.js';
import { shortDate } from './dates.js';

const toMin = (t) => {
  const [a, b] = t.split(':').map(Number);
  return a * 60 + b;
};
const fromMin = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;

const FAIL = 'לא הצלחתי לעדכן את גוגל כרגע. אפשר לנסות שוב.';

// New event (ev = { date, time }) or an existing one from the week view.
export function openEventEditor(ev) {
  const isNew = !ev.key;
  const draft = {
    title: isNew ? '' : ev.title,
    date: ev.startDate ?? ev.date,
    time: ev.time ?? null,
    end: ev.end ?? (ev.time ? fromMin(Math.min(toMin(ev.time) + 60, 23 * 60 + 59)) : null),
    span: ev.span ?? 1,
    colorId: ev.colorId ?? null,
  };

  if (!isNew && !ev.editable) {
    openSheet(() =>
      h(
        'div',
        { class: 'sheet-body' },
        h('h2', { class: 'sheet-title', dir: 'auto' }, ev.title),
        h('p', { class: 'soft' }, ev.time ? `${shortDate(ev.date)} · ${ev.time}–${ev.end}` : shortDate(ev.date)),
        h('p', { class: 'hint' }, 'זה מיומן משותף שאפשר רק לראות, אז את השינויים עושים בגוגל.'),
      ),
    );
    return;
  }

  openSheet((close) => {
    const dyn = h('div', { class: 'ev-dyn' });
    const paint = () =>
      fill(
        dyn,
        h(
          'div',
          { class: 'ev-when' },
          h('input', {
            type: 'date',
            class: 'field pill',
            id: 'ev-date',
            value: draft.date,
            'aria-label': 'יום',
            onchange: (e) => e.target.value && (draft.date = e.target.value),
          }),
          h(
            'button',
            {
              class: `mini${draft.time ? '' : ' on'}`,
              onclick: () => {
                if (draft.time) {
                  draft.time = null;
                  draft.end = null;
                } else {
                  draft.time = '09:00';
                  draft.end = '10:00';
                }
                paint();
              },
            },
            'כל היום',
          ),
        ),
        draft.time &&
          h(
            'div',
            { class: 'ev-when', dir: 'ltr' },
            TimeInput('ev-start', draft.time, 'משעה', (v) => {
              const len = draft.end ? toMin(draft.end) - toMin(draft.time) : 60;
              draft.time = v;
              if (!draft.end || toMin(draft.end) <= toMin(v)) draft.end = fromMin(Math.min(toMin(v) + Math.max(len, 30), 23 * 60 + 59));
              paint();
            }),
            h('span', { class: 'soft' }, '–'),
            TimeInput('ev-end', draft.end, 'עד', (v) => {
              draft.end = v;
            }),
          ),
        h('div', { class: 'label' }, 'צבע'),
        Swatches(draft.colorId, (id) => {
          draft.colorId = id;
          paint();
        }),
      );
    paint();

    const save = async () => {
      const title = draft.title.trim();
      if (!title) {
        toast('צריך שם לאירוע');
        return;
      }
      close();
      try {
        await saveEvent(isNew ? null : ev, { ...draft, title });
      } catch {
        toast(FAIL);
      }
    };

    const remove = async () => {
      close();
      try {
        await deleteEvent(ev);
        toast('נמחק', { action: 'ביטול', onAction: () => saveEvent(null, { ...ev, date: ev.startDate ?? ev.date }).catch(() => toast(FAIL)) });
      } catch {
        toast(FAIL);
      }
    };

    const title = h('input', {
      class: 'field big',
      id: 'ev-title',
      value: draft.title,
      placeholder: 'מה קורה?',
      'aria-label': 'שם האירוע',
      dir: 'auto',
      enterkeyhint: 'done',
      autocomplete: 'off',
      oninput: (e) => (draft.title = e.target.value),
      onkeydown: (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          save();
        }
      },
    });
    if (isNew) setTimeout(() => title.focus({ preventScroll: true }), 50);

    return h(
      'div',
      { class: 'sheet-body' },
      title,
      dyn,
      h(
        'div',
        { class: 'row actions' },
        h('button', { class: 'btn', onclick: save }, 'שמירה'),
        !isNew && h('button', { class: 'btn quiet', onclick: remove }, 'מחיקה'),
      ),
    );
  });
}

function TimeInput(id, value, label, onPick) {
  return h('input', {
    type: 'time',
    class: 'field pill',
    id,
    value: value || '',
    step: 900,
    'aria-label': label,
    onchange: (e) => e.target.value && onPick(e.target.value),
  });
}

// Google's colors in a row; the first circle is "no color" (the calendar's own).
function Swatches(selected, onPick) {
  return h(
    'div',
    { class: 'swatches' },
    h(
      'button',
      { class: `swatch none${selected ? '' : ' on'}`, 'aria-label': 'בלי צבע', onclick: () => onPick(null) },
      h('span', { class: 'dot' }),
    ),
    COLOR_IDS.map((id) =>
      h(
        'button',
        { class: `swatch${String(selected) === id ? ' on' : ''}`, 'aria-label': COLOR_MEANING[id] || COLORS[id].name, onclick: () => onPick(id) },
        h('span', { class: 'dot', style: { background: COLORS[id].hex, color: textOn(COLORS[id].hex) } }, String(selected) === id ? '✓' : ''),
        COLOR_MEANING[id] && h('span', { class: 'swatch-label' }, COLOR_MEANING[id]),
      ),
    ),
  );
}
