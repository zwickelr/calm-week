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

// A row of choices where one is on (or none, if allowNone).
export function Segmented(options, value, onPick, { allowNone = false, cls = '' } = {}) {
  return h(
    'div',
    { class: `seg ${cls}`, role: 'radiogroup' },
    options.map(([v, label]) =>
      h(
        'button',
        {
          class: `seg-btn${v === value ? ' on' : ''}`,
          role: 'radio',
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

// One-line add row inside a card, with a round ✓ to confirm (Enter works too).
export function AddRow(placeholder, onAdd, id) {
  let value = '';
  const ok = h('button', { class: 'add-ok', 'aria-label': 'להוסיף', disabled: true, onclick: () => commit() }, '✓');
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
      ok.disabled = !value.trim();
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
    onAdd(title);
    setTimeout(() => document.getElementById(id)?.focus({ preventScroll: true }));
  };
  return h('div', { class: 'add-row' }, input, ok);
}
