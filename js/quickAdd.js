import { h, fill } from './dom.js';
import { todayStr, dayLabel } from './dates.js';
import { TYPES } from './types.js';
import { everyLabel } from './util.js';
import { parseQuick } from './parse.js';
import { addTask, addRoutine } from './actions.js';
import { openSheet, toast } from './sheet.js';
import { TypeChips, WhenChips, TimeField } from './chips.js';

// One line, Enter, done. The guess shows underneath and any chip tap overrides it.
export function openQuickAdd({ date, time } = {}) {
  let text = '';
  const fresh = () => ({ type: undefined, date, time: undefined });
  let over = fresh();
  let input;

  const result = () => {
    const today = todayStr();
    const p = parseQuick(text, today);
    const d = over.date !== undefined ? over.date : p.date;
    return {
      ...p,
      type: over.type ?? p.type,
      date: d,
      // A tapped hour is only a default: a time typed in the text wins.
      time: d ? (over.time !== undefined ? over.time : (p.time ?? time ?? null)) : null,
    };
  };

  openSheet((close) => {
    const dyn = h('div', { class: 'qa-dyn' });
    const paint = () => {
      const r = result();
      const today = todayStr();
      fill(dyn, 
        text.trim()
          ? h('div', { class: 'guess' }, Guess(r, today))
          : h('div', { class: 'hint' }, 'אפשר לכתוב גם יום ושעה. הסוג יתמלא לבד.'),
        text.trim() && !r.everyDays && [
          h('div', { class: 'label' }, 'סוג'),
          TypeChips(r.type, (k) => {
            over.type = k;
            paint();
          }),
          h('div', { class: 'label' }, 'מתי'),
          WhenChips(
            r.date,
            (d) => {
              over.date = d;
              if (!d) over.time = undefined;
              paint();
            },
            { today },
          ),
          r.date &&
            TimeField(r.time, (v) => {
              over.time = v;
              paint();
            }),
        ],
      );
    };
    const submit = () => {
      const r = result();
      if (!text.trim()) return;
      if (r.everyDays) {
        addRoutine({ title: r.title, everyDays: r.everyDays });
        toast('נוספה שגרה 🔁');
      } else {
        addTask({ title: r.title, type: r.type, date: r.date, time: r.time });
        toast(r.date ? 'נכנס ליומן 🌿' : 'נכנס למגירה 🧺');
      }
      text = '';
      input.value = '';
      over = fresh();
      paint();
      input.focus();
    };
    input = h('input', {
      class: 'field big',
      placeholder: 'מה בא לך? למשל: טניס בשלישי ב-18',
      'aria-label': 'משימה חדשה',
      enterkeyhint: 'send',
      autocomplete: 'off',
      oninput: (e) => {
        text = e.target.value;
        paint();
      },
      onkeydown: (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          submit();
        }
      },
    });
    paint();
    return h(
      'div',
      { class: 'sheet-body' },
      input,
      dyn,
      h(
        'div',
        { class: 'row actions' },
        h('button', { class: 'btn', onclick: submit }, 'הוספה'),
        h('button', { class: 'btn quiet', onclick: close }, 'סיום'),
      ),
    );
  });
  input.focus();
}

function Guess(r, today) {
  if (r.everyDays) return `🔁 ${r.title} · ${everyLabel(r.everyDays)}`;
  const when = r.date ? ` · ${dayLabel(r.date, today)}${r.time ? ` ${r.time}` : ''}` : ' · למגירה';
  return `${TYPES[r.type].emoji} ${r.title}${when}`;
}
