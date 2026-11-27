import { h, fill } from './dom.js';
import { openSheet, toast } from './sheet.js';
import { itemById, eventById } from './store.js';
import { KINDS, KIND_ORDER } from './model.js';
import { Segmented } from './ui.js';
import { TitleField, ItemForm, EventForm } from './forms.js';
import { addItem, editItem, setDone, removeItem, promoteToTask, saveEvent, taskToEvent, removeEvent } from './actions.js';
import { todayStr } from './dates.js';

const PLACEHOLDER = {
  task: 'מה צריך לעשות?',
  event: 'מה קורה?',
  shop: 'מה לקנות?',
  idea: 'מה הרעיון?',
  dream: 'על מה את חולמת?',
};

const blankItem = (kind, preset = {}) => ({
  kind, title: '', notes: '', priority: null, due: null, tags: [], avoiding: false, subtasks: [], list: 'groceries', qty: '', status: 'captured', ...preset,
});

const blankEvent = (preset = {}) => {
  const time = preset.time ?? null;
  const end = time ? `${String(Math.min(Number(time.slice(0, 2)) + 1, 23)).padStart(2, '0')}:${time.slice(3)}` : null;
  return { title: '', date: todayStr(), time, end, span: 1, category: null, repeat: 'none', notes: '', ...preset, time, end };
};

const Actions = (...buttons) => h('div', { class: 'row actions' }, buttons);
const Btn = (label, onclick, cls = '') => h('button', { class: `btn ${cls}`, onclick }, label);

// Quick add: pick what it is, see only what that needs.
export function openNew(kind = 'task', preset = {}) {
  const drafts = { event: blankEvent(preset.event) };
  for (const k of KIND_ORDER) if (k !== 'event') drafts[k] = blankItem(k, preset[k]);
  let title = preset.title ?? '';

  openSheet((close) => {
    const body = h('div', { class: 'sheet-body' });
    const paint = (focus) => {
      const d = drafts[kind];
      d.title = title;
      const proxy = { get title() { return title; }, set title(v) { title = v; } };
      fill(
        body,
        Segmented(KIND_ORDER.map((k) => [k, KINDS[k].label]), kind, (k) => {
          kind = k;
          paint(false);
        }, { cls: 'kinds' }),
        TitleField(proxy, PLACEHOLDER[kind], save, focus),
        kind === 'event' ? EventForm(d) : ItemForm(d),
        Actions(Btn('הוספה', save)),
      );
    };
    const save = () => {
      const t = title.trim();
      if (!t) return toast('צריך לכתוב משהו');
      const d = { ...drafts[kind], title: t };
      if (kind === 'event') saveEvent(null, d);
      else addItem(d);
      close();
      toast(kind === 'event' ? 'נכנס ליומן 🌿' : `נשמר ב${KINDS[kind].plural} 🌿`);
    };
    paint(true);
    return body;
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
      h('div', { class: 'sheet-kind' }, KINDS[t.kind].label),
      TitleField(d, PLACEHOLDER[t.kind], save, false),
      ItemForm(d),
      Actions(
        Btn('שמירה', save),
        (t.kind === 'task' || t.kind === 'shop') && Btn(t.done ? 'להחזיר' : t.kind === 'shop' ? 'קניתי ✓' : 'עשיתי ✓', done, 'mint-btn'),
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
