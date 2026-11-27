import { h, fill } from './dom.js';
import { taskById } from './store.js';
import { editTask, removeTask, setDone } from './actions.js';
import { openSheet, toast } from './sheet.js';
import { TypeChips } from './chips.js';

export function openTaskEditor(id) {
  const t = taskById(id);
  if (!t) return;
  const draft = { ...t };
  openSheet((close) => {
    const dyn = h('div');
    const paint = () =>
      fill(dyn, 
        h('div', { class: 'label' }, 'רשימה'),
        TypeChips(draft.type, (k) => {
          draft.type = k;
          paint();
        }),
      );
    paint();
    const save = () => {
      editTask(id, {
        title: draft.title.trim() || t.title,
        notes: draft.notes,
        type: draft.type,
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
