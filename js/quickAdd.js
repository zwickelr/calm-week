import { h, fill } from './dom.js';
import { todayStr, dayLabel } from './dates.js';
import { TYPES } from './types.js';
import { everyLabel } from './util.js';
import { parseQuick } from './parse.js';
import { addTask, addRoutine } from './actions.js';
import { toast } from './sheet.js';
import { TypeChips, WhenChips } from './chips.js';

// Always-open add bar at the bottom: type, tap "הוספה" (or Enter). Tapping
// outside the bar never saves; it just clears the draft.
const PLACEHOLDER = 'מה בא לך? למשל: טניס בשלישי ב-18';
let preset = { date: undefined, time: undefined };
let over = { type: undefined, date: undefined, time: undefined };
let text = '';
let input;
let panel;
let dock;

const reset = () => {
  text = '';
  preset = { date: undefined, time: undefined };
  over = { type: undefined, date: undefined, time: undefined };
  if (input) {
    input.value = '';
    input.placeholder = PLACEHOLDER;
  }
};

function result() {
  const p = parseQuick(text, todayStr());
  const d = over.date !== undefined ? over.date : (p.date ?? preset.date ?? null);
  return {
    ...p,
    type: over.type ?? p.type,
    date: d,
    // A tapped hour is only a default: a time typed in the text wins.
    time: d ? (over.time !== undefined ? over.time : (p.time ?? preset.time ?? null)) : null,
  };
}

function paint() {
  const r = result();
  const today = todayStr();
  const open = !!text.trim();
  dock.classList.toggle('typing', open);
  fill(
    panel,
    open && h('div', { class: 'guess' }, Guess(r, today)),
    // Two thin scrollable rows, no labels: fix the type or the day with one tap.
    open &&
      !r.everyDays && [
        TypeChips(r.type, (k) => {
          over.type = k;
          paint();
        }),
        WhenChips(
          r.date,
          (d) => {
            over.date = d;
            if (!d) over.time = undefined;
            paint();
          },
          { today },
        ),
      ],
  );
}

function submit() {
  if (!text.trim()) return;
  const r = result();
  if (r.everyDays) {
    addRoutine({ title: r.title, everyDays: r.everyDays });
    toast('נוספה שגרה 🔁');
  } else {
    addTask({ title: r.title, type: r.type, date: r.date, time: r.time });
    toast(r.date ? 'נכנס ליומן 🌿' : 'נכנס למגירה 🧺');
  }
  reset();
  paint();
  input.focus();
}

export function mountQuickBar(root) {
  input = h('input', {
    class: 'qb-input',
    placeholder: PLACEHOLDER,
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
  panel = h('div', { class: 'qb-panel' });
  dock = h(
    'div',
    { class: 'quickbar' },
    panel,
    h('div', { class: 'qb-row' }, input, h('button', { class: 'qb-add', onclick: submit }, 'הוספה')),
  );
  root.append(dock);

  document.addEventListener('pointerdown', (e) => {
    if (dock.contains(e.target) || e.target.closest?.('.cal-col, .cal-dayhead')) return;
    if (!text && preset.date === undefined) return;
    reset();
    paint();
    input.blur();
  });

  // Keep the bar above the iPhone keyboard.
  const vv = window.visualViewport;
  if (vv) {
    const place = () => {
      dock.style.bottom = `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`;
    };
    vv.addEventListener('resize', place);
    vv.addEventListener('scroll', place);
  }
  paint();
}

// Tapping an hour or a day fills in when; the bar opens ready to type.
export function openQuickAdd({ date, time } = {}) {
  preset = { date, time };
  over = { type: undefined, date: undefined, time: undefined };
  input.placeholder = date ? `מה ב${dayLabel(date, todayStr())}${time ? ` ב-${time}` : ''}?` : PLACEHOLDER;
  paint();
  input.focus();
}

function Guess(r, today) {
  if (r.everyDays) return `🔁 ${r.title} · ${everyLabel(r.everyDays)}`;
  const when = r.date ? ` · ${dayLabel(r.date, today)}${r.time ? ` ${r.time}` : ''}` : ' · למגירה';
  return `${TYPES[r.type].emoji} ${r.title}${when}`;
}
