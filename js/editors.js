import { h, fill } from './dom.js';
import { openSheet, toast } from './sheet.js';
import { itemById, eventById, getState } from './store.js';
import { KINDS } from './model.js';
import { TitleField, ItemForm, EventForm } from './forms.js';
import { editItem, setDone, removeItem, promoteToTask, saveEvent, taskToEvent, removeEvent } from './actions.js';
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
    if (t.kind === 'task') {
      extra.push(Btn('להפוך לאירוע ביומן', () => {
        editItem(id, { ...d, title: d.title.trim() || t.title });
        close();
        setTimeout(() => openTaskToEvent(id), 260);
      }, 'soft-btn'));
    }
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

// "Book the doctor" → the actual appointment. The task is marked done, no duplicate.
function openTaskToEvent(taskId) {
  const t = itemById(taskId);
  const d = blankEvent({ date: t.due ?? todayStr(), time: '09:00', notes: t.notes, category: t.tags.includes('בריאות') ? 'health' : null });
  d.title = t.title;
  openSheet((close) => {
    const save = () => {
      taskToEvent(taskId, { ...d, title: d.title.trim() || t.title });
      close();
    };
    return h('div', { class: 'sheet-body' }, h('div', { class: 'sheet-kind' }, 'מתי זה קורה?'), TitleField(d, PLACEHOLDER.event, save, false), EventForm(d), Actions(Btn('להכניס ליומן', save)));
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
