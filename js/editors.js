import { h, fill } from './dom.js';
import { openSheet, toast } from './sheet.js';
import { itemById, eventById, getState } from './store.js';
import { KINDS, LIST_PALETTE, cardHex } from './model.js';
import { TitleField, ItemForm, EventForm } from './forms.js';
import { RoundBtn } from './ui.js';
import { editList, removeList, editItem, setDone, removeItem, promoteToTask, saveEvent, removeEvent } from './actions.js';
import { todayStr } from './dates.js';

const PLACEHOLDER = {
  task: 'מה צריך לעשות?',
  event: 'מה קורה?',
  shop: 'מה לקנות?',
  idea: 'מה הרעיון?',
  dream: 'מה הייתי רוצה מתישהו?',
};

const blankEvent = (preset = {}) => {
  const time = preset.time ?? null;
  const end = time ? `${String(Math.min(Number(time.slice(0, 2)) + 1, 23)).padStart(2, '0')}:${time.slice(3)}` : null;
  return { title: '', date: todayStr(), time, end, span: 1, category: null, repeat: 'none', notes: '', ...preset, time, end };
};

const Actions = (...buttons) => h('div', { class: 'row actions' }, buttons);
const Btn = (label, onclick, cls = '') => h('button', { class: `btn ${cls}`, onclick }, label);

// A new calendar event: always an event, so no type to choose.
export function openNewEvent(preset = {}) {
  const d = blankEvent(preset);
  openSheet((close) => {
    const save = () => {
      const title = d.title.trim();
      if (!title) return toast('צריך שם לאירוע');
      saveEvent(null, { ...d, title });
      close();
    };
    return h('div', { class: 'sheet-body' }, TitleField(d, PLACEHOLDER.event, save, true), EventForm(d), Actions(Btn('הוספה', save)));
  });
}

export function openItem(id) {
  const t = itemById(id);
  if (!t) return;
  const d = structuredClone(t);
  openSheet((close) => {
    const save = () => {
      editItem(id, { ...d, title: d.title.trim() || t.title });
      close();
    };
    const done = () => {
      setDone(id, !t.done);
      close();
      if (!t.done) toast(t.kind === 'shop' ? 'נקנה 🌿' : 'יופי 🌿');
    };
    const extra = [];
    if (t.kind === 'idea' || t.kind === 'dream') {
      extra.push(Btn(t.kind === 'dream' ? 'להתחיל: להפוך למשימה' : 'להפוך למשימה', () => {
        editItem(id, { ...d, title: d.title.trim() || t.title });
        promoteToTask(id);
        close();
      }, 'soft-btn'));
    }
    return h(
      'div',
      { class: 'sheet-body' },
      h('div', { class: 'sheet-kind' }, getState().lists.find((l) => l.key === t.list)?.label ?? KINDS[t.kind].label),
      TitleField(d, PLACEHOLDER[t.kind], save, false),
      ItemForm(d),
      Actions(
        Btn('שמירה', save),
        t.kind === 'task' && Btn(t.done ? 'להחזיר' : 'עשיתי ✓', done, 'mint-btn'),
      ),
      extra.length > 0 && Actions(...extra),
      h('button', { class: 'link-btn danger', onclick: () => {
        removeItem(id);
        close();
      } }, 'מחיקה'),
    );
  });
}

// occDate: the day that was tapped, for "only this time" on repeating events.
export function openEvent(id, occDate) {
  const e = eventById(id);
  if (!e) return;
  const d = structuredClone(e);
  openSheet((close) => {
    const box = h('div', { class: 'sheet-body' });
    const save = () => {
      saveEvent(id, { ...d, title: d.title.trim() || e.title });
      close();
    };
    const askDelete = () => {
      if (e.repeat === 'none') {
        removeEvent(id);
        close();
        return;
      }
      fill(
        box,
        h('div', { class: 'sheet-kind' }, 'אירוע שחוזר'),
        h('h2', { class: 'sheet-title', dir: 'auto' }, e.title),
        Actions(
          Btn('רק הפעם', () => {
            removeEvent(id, occDate);
            close();
          }),
          Btn('את כל הסדרה', () => {
            removeEvent(id);
            close();
          }, 'quiet'),
        ),
      );
    };
    fill(
      box,
      h('div', { class: 'sheet-kind' }, e.repeat !== 'none' ? 'אירוע שחוזר · שינוי חל על כל הסדרה' : 'אירוע ביומן'),
      TitleField(d, PLACEHOLDER.event, save, false),
      EventForm(d),
      Actions(Btn('שמירה', save)),
      h('button', { class: 'link-btn danger', onclick: askDelete }, 'מחיקה'),
    );
    return box;
  });
}

// A list's "⋯" menu: rename it, pick its color from the brand palette, or delete it.
export function openListMenu(key) {
  const l = getState().lists.find((x) => x.key === key);
  if (!l) return;
  const d = { title: l.label, color: cardHex(l.card) };
  openSheet((close) => {
    const swatches = h('div', { class: 'swatches' });
    const paint = () =>
      fill(
        swatches,
        LIST_PALETTE.map(([hex, name]) =>
          h('button', {
            class: `swatch${d.color === hex ? ' on' : ''}`,
            style: { background: hex },
            'aria-label': name,
            'aria-pressed': String(d.color === hex),
            onclick: () => {
              d.color = hex;
              paint();
            },
          }, d.color === hex ? '✓' : ''),
        ),
      );
    paint();
    const save = () => {
      editList(key, { label: d.title.trim() || l.label, card: d.color });
      close();
    };
    return h(
      'div',
      { class: 'sheet-body' },
      h('div', { class: 'sheet-kind' }, 'עריכת רשימה'),
      // The name, with the delete button beside it.
      h(
        'div',
        { class: 'title-row' },
        TitleField(d, 'שם הרשימה', save, false),
        RoundBtn('trash', 'מחיקת הרשימה', () => {
          close();
          removeList(key);
        }, 'danger-btn'),
      ),
      h('div', { class: 'label' }, 'צבע'),
      swatches,
      Actions(Btn('שמירה', save)),
    );
  });
}
