import { h } from './dom.js';
import { icon } from './icons.js';
import { PRIORITIES } from './model.js';
import { shortDate, todayStr, daysBetween } from './dates.js';

// Small shared pieces, so every section looks and behaves the same.

export const Check = (done, onToggle, label) =>
  h('button', { class: `check${done ? ' on' : ''}`, role: 'checkbox', 'aria-checked': String(!!done), 'aria-label': label, onclick: onToggle }, done ? '✓' : '');

export const PriorityPill = (p) => p && h('span', { class: `pill ${PRIORITIES[p].cls}` }, PRIORITIES[p].label);

export function DuePill(date, done) {
  if (!date) return null;
  const diff = daysBetween(todayStr(), date);
  const text = diff === 0 ? 'היום' : diff === 1 ? 'מחר' : diff < 0 ? `באיחור · ${shortDate(date)}` : shortDate(date);
  return h('span', { class: `pill due${diff < 0 && !done ? ' late' : ''}` }, text);
}

export const Tag = (t) => h('span', { class: 'pill tag-pill' }, t);

// A row of choices where one is on (or none, if allowNone). A label can be an icon, with aria text.
export function Segmented(options, value, onPick, { allowNone = false, cls = '' } = {}) {
  return h(
    'div',
    { class: `seg ${cls}`, role: 'radiogroup' },
    options.map(([v, label, aria]) =>
      h(
        'button',
        {
          class: `seg-btn${v === value ? ' on' : ''}`,
          role: 'radio',
          'aria-label': aria,
          'aria-checked': String(v === value),
          onclick: () => onPick(allowNone && v === value ? null : v),
        },
        label,
      ),
    ),
  );
}

// Big title at the top of a section, with an optional round button on the side.
export function PageHead(title, sub, action) {
  return h('header', { class: 'page-head' }, h('div', { class: 'page-titles' }, h('h1', { class: 'page-title' }, title), sub && h('p', { class: 'page-sub' }, sub)), action);
}

export const RoundBtn = (name, label, onclick, cls = '') => h('button', { class: `round ${cls}`, 'aria-label': label, onclick }, icon(name, 20));

// A friendly empty state.
export const Empty = (text, hint) => h('div', { class: 'empty' }, h('p', { class: 'empty-text' }, text), hint && h('p', { class: 'empty-hint' }, hint));

// One-line add row inside a card. A round ✓ shows once something is typed (Enter works too).
export function AddRow(placeholder, onAdd, id) {
  let value = '';
  const ok = h('button', { class: 'add-ok', 'aria-label': 'להוסיף', hidden: true, onclick: () => commit() }, '✓');
  const input = h('input', {
    class: 'add-input',
    id,
    placeholder,
    'aria-label': placeholder,
    enterkeyhint: 'done',
    autocomplete: 'off',
    dir: 'auto',
    oninput: (e) => {
      value = e.target.value;
      ok.hidden = !value.trim();
    },
    onkeydown: (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        commit();
      }
    },
  });
  const commit = () => {
    const title = value.trim();
    if (!title) return;
    value = '';
    input.value = '';
    ok.hidden = true;
    onAdd(title);
    setTimeout(() => document.getElementById(id)?.focus({ preventScroll: true }));
  };
  return h('div', { class: 'add-row' }, input, ok);
}

// Slide a row to the right to show a trash button behind it (like iOS lists, mirrored for Hebrew).
let openRow = null;
const OPEN_X = 72;

export function SwipeRow(content, onDelete, label) {
  const front = h('div', { class: 'swipe-front' }, content);
  const trash = h('button', { class: 'swipe-trash', 'aria-label': `למחוק: ${label}`, onclick: onDelete }, icon('trash', 22));
  const row = h('div', { class: 'swipe' }, trash, front);
  let x0 = null;
  let y0 = 0;
  let dx = 0;
  let dragging = false;
  let isOpen = false;
  let swallowClick = false;
  const place = (x, animate) => {
    front.style.transition = animate ? 'transform 0.2s ease' : 'none';
    front.style.transform = x ? `translateX(${x}px)` : '';
  };
  const close = () => {
    isOpen = false;
    place(0, true);
    if (openRow === close) openRow = null;
  };
  front.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    x0 = e.clientX;
    y0 = e.clientY;
    dragging = false;
  });
  front.addEventListener('pointermove', (e) => {
    if (x0 == null) return;
    const mx = e.clientX - x0;
    const my = e.clientY - y0;
    if (!dragging) {
      if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) {
        x0 = null;
        return;
      }
      if (Math.abs(mx) < 8) return;
      dragging = true;
      front.setPointerCapture?.(e.pointerId);
      if (openRow && openRow !== close) openRow();
    }
    dx = Math.max(0, Math.min(OPEN_X + 24, (isOpen ? OPEN_X : 0) + mx));
    place(dx, false);
  });
  const end = () => {
    if (x0 == null) return;
    x0 = null;
    if (!dragging) {
      if (isOpen) {
        swallowClick = true;
        close();
      }
      return;
    }
    swallowClick = true;
    isOpen = dx > OPEN_X / 2;
    place(isOpen ? OPEN_X : 0, true);
    if (isOpen) openRow = close;
  };
  front.addEventListener('pointerup', end);
  front.addEventListener('pointercancel', end);
  // A drag is not a tap: keep it from ticking or opening the item.
  front.addEventListener('click', (e) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
  return row;
}
