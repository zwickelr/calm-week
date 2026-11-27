import { h, fill } from './dom.js';
import { Segmented, Check } from './ui.js';
import { icon } from './icons.js';
import { uid, pad } from './util.js';
import { PRIORITIES, PRIORITY_ORDER, SHOP_LISTS, SHOP_ORDER, IDEA_STATUS, TASK_TAGS, CATEGORIES, CATEGORY_ORDER, REPEATS, textOn } from './model.js';
import { hebrewLabel } from './dates.js';

// The fields for each kind. Each form edits a draft in place and repaints itself;
// the sheet around it decides what saving means.

const toMin = (t) => {
  const [a, b] = t.split(':').map(Number);
  return a * 60 + b;
};
const fromMin = (m) => `${pad(Math.floor(Math.min(m, 1439) / 60))}:${pad(Math.min(m, 1439) % 60)}`;

export function TitleField(draft, placeholder, onEnter, autofocus) {
  const el = h('input', {
    class: 'field big',
    id: 'f-title',
    value: draft.title,
    placeholder,
    'aria-label': placeholder,
    dir: 'auto',
    enterkeyhint: 'done',
    autocomplete: 'off',
    oninput: (e) => (draft.title = e.target.value),
    onkeydown: (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        onEnter();
      }
    },
  });
  if (autofocus) setTimeout(() => el.focus({ preventScroll: true }), 60);
  return el;
}

const Label = (t) => h('div', { class: 'label' }, t);

const Notes = (draft) =>
  h('textarea', { class: 'field notes', id: 'f-notes', rows: 2, placeholder: 'הערות', 'aria-label': 'הערות', dir: 'auto', value: draft.notes || '', oninput: (e) => (draft.notes = e.target.value) });

function DateField(id, value, label, onPick) {
  return h(
    'div',
    { class: 'date-row' },
    h('input', { type: 'date', class: 'field pill-field', id, value: value || '', 'aria-label': label, onchange: (e) => onPick(e.target.value || null) }),
    value && h('button', { class: 'link-btn', onclick: () => onPick(null) }, 'בלי תאריך'),
  );
}

const priorityOptions = () => PRIORITY_ORDER.map((p) => [p, PRIORITIES[p].label]);

export function ItemForm(draft) {
  const box = h('div', { class: 'form' });
  const paint = () => fill(box, ...fieldsFor(draft, paint));
  paint();
  return box;
}

function fieldsFor(d, paint) {
  if (d.kind === 'task') {
    return [
      Label('עד מתי'),
      DateField('f-due', d.due, 'עד מתי', (v) => {
        d.due = v;
        paint();
      }),
      Label('עדיפות'),
      Segmented(priorityOptions(), d.priority, (v) => {
        d.priority = v;
        paint();
      }, { allowNone: true }),
      Label('תגיות'),
      h(
        'div',
        { class: 'chips' },
        [...new Set([...TASK_TAGS, ...d.tags])].map((t) =>
          h('button', { class: `chip${d.tags.includes(t) ? ' on' : ''}`, onclick: () => {
            d.tags = d.tags.includes(t) ? d.tags.filter((x) => x !== t) : [...d.tags, t];
            paint();
          } }, t),
        ),
        h(
          'button',
          { class: `chip avoid${d.avoiding ? ' on' : ''}`, onclick: () => {
            d.avoiding = !d.avoiding;
            paint();
          } },
          'דוחה את זה',
        ),
      ),
      Label('שלבים'),
      Subtasks(d, paint),
      Notes(d),
    ];
  }
  if (d.kind === 'shop') {
    return [
      Label('רשימה'),
      Segmented(SHOP_ORDER.map((k) => [k, SHOP_LISTS[k].label]), d.list, (v) => {
        d.list = v;
        paint();
      }),
      h(
        'div',
        { class: 'two' },
        h('div', {}, Label('כמות'), h('input', { class: 'field pill-field', id: 'f-qty', value: d.qty || '', placeholder: 'למשל 2', 'aria-label': 'כמות', oninput: (e) => (d.qty = e.target.value) })),
        h('div', {}, Label('צריך עד'), DateField('f-due', d.due, 'צריך עד', (v) => {
          d.due = v;
          paint();
        })),
      ),
      Label('עדיפות'),
      Segmented(priorityOptions(), d.priority, (v) => {
        d.priority = v;
        paint();
      }, { allowNone: true }),
      Notes(d),
    ];
  }
  if (d.kind === 'idea') {
    return [
      Label('איפה זה עומד'),
      Segmented(Object.entries(IDEA_STATUS), d.status, (v) => {
        d.status = v;
        paint();
      }),
      Label('תגיות'),
      h('input', {
        class: 'field',
        id: 'f-tags',
        value: d.tags.join(', '),
        placeholder: 'למשל: תה, עיצוב',
        'aria-label': 'תגיות',
        dir: 'auto',
        onchange: (e) => (d.tags = e.target.value.split(',').map((x) => x.trim()).filter(Boolean)),
      }),
      Notes(d),
    ];
  }
  return [Notes(d)];
}

function Subtasks(d, paint) {
  let text = '';
  const add = () => {
    if (!text.trim()) return;
    d.subtasks = [...d.subtasks, { id: uid(), title: text.trim(), done: false }];
    text = '';
    paint();
    setTimeout(() => document.getElementById('f-sub')?.focus());
  };
  return h(
    'div',
    { class: 'subtasks' },
    d.subtasks.map((s) =>
      h(
        'div',
        { class: 'sub-row' },
        Check(s.done, () => {
          s.done = !s.done;
          paint();
        }, s.title),
        h('span', { class: `sub-title${s.done ? ' done' : ''}`, dir: 'auto' }, s.title),
        h('button', { class: 'link-btn', 'aria-label': `להסיר ${s.title}`, onclick: () => {
          d.subtasks = d.subtasks.filter((x) => x !== s);
          paint();
        } }, '✕'),
      ),
    ),
    h(
      'div',
      { class: 'add-row small' },
      h('span', { class: 'add-plus', 'aria-hidden': 'true' }, icon('plus', 16)),
      h('input', {
        class: 'add-input',
        id: 'f-sub',
        placeholder: 'להוסיף שלב',
        'aria-label': 'להוסיף שלב',
        dir: 'auto',
        oninput: (e) => (text = e.target.value),
        onkeydown: (e) => {
          if (e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            add();
          }
        },
        onblur: add,
      }),
    ),
  );
}

// ---- Calendar event ----
export function EventForm(d) {
  const box = h('div', { class: 'form' });
  const paint = () =>
    fill(
      box,
      h(
        'div',
        { class: 'date-row' },
        h('input', { type: 'date', class: 'field pill-field', id: 'f-date', value: d.date, 'aria-label': 'יום', onchange: (e) => {
          if (e.target.value) {
            d.date = e.target.value;
            paint();
          }
        } }),
        h('button', { class: `chip${d.time ? '' : ' on'}`, onclick: () => {
          if (d.time) {
            d.time = null;
            d.end = null;
          } else {
            d.time = '09:00';
            d.end = '10:00';
          }
          paint();
        } }, 'כל היום'),
      ),
      d.time &&
        h(
          'div',
          { class: 'date-row', dir: 'ltr' },
          h('input', { type: 'time', class: 'field pill-field', id: 'f-start', value: d.time, 'aria-label': 'משעה', onchange: (e) => {
            const v = e.target.value;
            if (!v) return;
            const len = d.end ? Math.max(toMin(d.end) - toMin(d.time), 30) : 60;
            d.time = v;
            if (!d.end || toMin(d.end) <= toMin(v)) d.end = fromMin(toMin(v) + len);
            paint();
          } }),
          h('span', { class: 'soft' }, '–'),
          h('input', { type: 'time', class: 'field pill-field', id: 'f-end', value: d.end || '', 'aria-label': 'עד', onchange: (e) => (d.end = e.target.value || null) }),
        ),
      Label('קטגוריה'),
      h(
        'div',
        { class: 'chips' },
        CATEGORY_ORDER.map((c) =>
          h(
            'button',
            {
              class: `chip cat${d.category === c ? ' on' : ''}`,
              style: { '--c': CATEGORIES[c].color, '--t': textOn(CATEGORIES[c].color) },
              onclick: () => {
                d.category = d.category === c ? null : c;
                paint();
              },
            },
            h('span', { class: 'cat-dot' }),
            CATEGORIES[c].label,
          ),
        ),
      ),
      Label('חוזר'),
      h(
        'select',
        { class: 'field pill-field', id: 'f-repeat', 'aria-label': 'חוזר', onchange: (e) => {
          d.repeat = e.target.value;
          paint();
        } },
        Object.entries(REPEATS).map(([k, label]) => h('option', { value: k, selected: d.repeat === k }, label)),
      ),
      d.repeat === 'hebrew' && h('p', { class: 'hint' }, `כל שנה ב-${hebrewLabel(d.date)}`),
      Notes(d),
    );
  paint();
  return box;
}
