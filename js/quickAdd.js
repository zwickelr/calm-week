import { h, fill } from './dom.js';
import { todayStr, addDays, shortDate } from './dates.js';
import { TYPES, TYPE_ORDER } from './types.js';
import { pad } from './util.js';
import { parseQuick } from './parse.js';
import { addTask } from './actions.js';
import { toast } from './sheet.js';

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
    // One row of three dropdowns showing the guess; change any of them.
    open &&
      h(
        'div',
        { class: 'qb-selects' },
        Select('סוג', typeOptions(), r.type, (v) => {
          over.type = v;
          paint();
        }),
        Select('יום', dayOptions(today, r.date), r.date ?? '', (v) => {
          over.date = v || null;
          if (!v) over.time = undefined;
          paint();
        }),
        Select(
          'שעה',
          timeOptions(r.time),
          r.time ?? '',
          (v) => {
            over.time = v || null;
            paint();
          },
          !r.date,
        ),
      ),
  );
}

const typeOptions = () => TYPE_ORDER.map((k) => [k, `${TYPES[k].emoji} ${TYPES[k].label}`]);

// Plain dates in order, a month ahead; a typed date further out is added in its place.
function dayOptions(today, date) {
  const dates = Array.from({ length: 31 }, (_, i) => addDays(today, i));
  if (date && !dates.includes(date)) dates.push(date);
  dates.sort();
  return [['', 'בלי יום'], ...dates.map((d) => [d, shortDate(d)])];
}

function timeOptions(time) {
  const opts = [['', 'בלי שעה']];
  for (let m = 6 * 60; m < 24 * 60; m += 30) opts.push([`${pad(Math.floor(m / 60))}:${pad(m % 60)}`]);
  if (time && !opts.some(([v]) => v === time)) opts.push([time]);
  return opts.sort((a, b) => a[0].localeCompare(b[0])).map(([v, l]) => [v, l ?? v]);
}

function Select(label, options, value, onChange, disabled = false) {
  return h(
    'label',
    { class: `qb-select${disabled ? ' disabled' : ''}` },
    h(
      'select',
      { 'aria-label': label, disabled, onchange: (e) => onChange(e.target.value) },
      options.map(([v, l]) => h('option', { value: v, selected: v === value }, l)),
    ),
  );
}

function submit() {
  if (!text.trim()) return;
  const r = result();
  addTask({ title: r.title, type: r.type, date: r.date, time: r.time });
  toast(r.date ? 'נכנס ליומן 🌿' : 'נכנס למגירה 🧺');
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
  input.placeholder = date ? `מה ב-${shortDate(date)}${time ? ` ב-${time}` : ''}?` : PLACEHOLDER;
  paint();
  input.focus();
}
