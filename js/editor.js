import { h, fill } from './dom.js';
import { taskById } from './store.js';
import { todayStr } from './dates.js';
import { TYPES } from './types.js';
import { editTask, removeTask, setDone } from './actions.js';
import { openSheet, toast } from './sheet.js';
import { TypeChips, WhenChips, TimeField } from './chips.js';

export function openTaskEditor(id) {
  const t = taskById(id);
  if (!t) return;
  const draft = { ...t };
  openSheet((close) => {
    const dyn = h('div');
    const paint = () =>
      fill(dyn, 
        h('div', { class: 'label' }, 'סוג'),
        TypeChips(draft.type, (k) => {
          draft.type = k;
          paint();
        }),
        h('div', { class: 'label' }, 'מתי'),
        WhenChips(
          draft.date,
          (d) => {
            draft.date = d;
            if (!d) draft.time = null;
            paint();
          },
          { today: todayStr() },
        ),
        draft.date &&
          TimeField(draft.time, (v) => {
            draft.time = v;
            paint();
          }),
      );
    paint();
    const save = () => {
      editTask(id, {
        title: draft.title.trim() || t.title,
        notes: draft.notes,
        type: draft.type,
        date: draft.date,
        time: draft.date ? draft.time : null,
      });
      close();
    };
    const doneLabel = t.done ? 'להחזיר' : t.type === 'buy' ? 'קניתי ✓' : 'עשיתי ✓';
    return h(
      'div',
      { class: 'sheet-body' },
      h('input', {
        class: 'field big',
        value: draft.title,
        'aria-label': 'שם המשימה',
        oninput: (e) => (draft.title = e.target.value),
      }),
      dyn,
      h('div', { class: 'label' }, 'הערות'),
      h('textarea', {
        class: 'field',
        rows: 2,
        value: draft.notes || '',
        'aria-label': 'הערות',
        oninput: (e) => (draft.notes = e.target.value),
      }),
      h(
        'div',
        { class: 'row actions' },
        h('button', { class: 'btn', onclick: save }, 'שמירה'),
        h(
          'button',
          {
            class: 'btn soft-btn',
            onclick: () => {
              setDone(id, !t.done);
              close();
              if (!t.done) toast('יופי 🌿');
            },
          },
          doneLabel,
        ),
        h(
          'button',
          {
            class: 'btn quiet',
            onclick: () => {
              removeTask(id);
              close();
            },
          },
          'מחיקה',
        ),
      ),
    );
  });
}

// Short "when?" sheet for taking something out of the drawer.
export function openScheduleSheet(id) {
  const t = taskById(id);
  if (!t) return;
  const draft = { date: null, time: null };
  openSheet((close) => {
    const dyn = h('div');
    const paint = () =>
      fill(dyn, 
        WhenChips(
          draft.date,
          (d) => {
            draft.date = d;
            paint();
          },
          { today: todayStr(), noneLabel: null },
        ),
        draft.date &&
          TimeField(draft.time, (v) => {
            draft.time = v;
            paint();
          }),
        draft.date &&
          h(
            'div',
            { class: 'row actions' },
            h(
              'button',
              {
                class: 'btn',
                onclick: () => {
                  editTask(id, { date: draft.date, time: draft.time });
                  close();
                  toast('נכנס ליומן 🌿');
                },
              },
              'לשבץ',
            ),
          ),
      );
    paint();
    return h('div', { class: 'sheet-body' }, h('h2', { class: 'sheet-title' }, `מתי? ${TYPES[t.type].emoji} ${t.title}`), dyn);
  });
}
