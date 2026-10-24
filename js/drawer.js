import { h } from './dom.js';
import { getState } from './store.js';
import { TYPES, TYPE_ORDER } from './types.js';
import { addTask, setDone } from './actions.js';
import { openTaskEditor, openScheduleSheet } from './editor.js';

const countLabel = (n) => (n === 0 ? 'ריקה ונעימה' : n === 1 ? 'דבר טוב אחד' : `${n} דברים טובים`);

// Typed-but-unsaved text per list survives re-renders; which list to refocus after adding.
const drafts = {};
let refocus = null;

// Everything without a day, as open lists. Every list has its own add row.
export function DrawerView() {
  const items = getState().tasks.filter((t) => !t.done && !t.date);
  return h(
    'section',
    { class: 'drawer' },
    h(
      'div',
      { class: 'drawer-head' },
      h('span', { class: 'drawer-title' }, 'במגירה'),
      h('span', { class: 'soft' }, countLabel(items.length)),
    ),
    TYPE_ORDER.map((k) => List(k, items.filter((t) => t.type === k))),
  );
}

function List(type, list) {
  return h(
    'div',
    { class: 'group' },
    h('h3', { class: 'group-title' }, `${TYPES[type].emoji} ${TYPES[type].label}`),
    list.map(DrawerItem),
    AddRow(type),
  );
}

function DrawerItem(t) {
  return h(
    'div',
    { class: 'ditem' },
    h('button', { class: 'ditem-title', onclick: () => openTaskEditor(t.id) }, t.title),
    t.type === 'buy'
      ? h('button', { class: 'tag mint', onclick: () => setDone(t.id, true) }, 'קניתי ✓')
      : h('button', { class: 'tag yellow', onclick: () => openScheduleSheet(t.id) }, '+ ליומן'),
  );
}

function AddRow(type) {
  const save = () => {
    const title = (drafts[type] || '').trim();
    if (!title) return;
    drafts[type] = '';
    refocus = type;
    addTask({ title, type });
  };
  // The add button only shows once there is something to add.
  const btn = h('button', { class: 'tag black', hidden: !(drafts[type] || '').trim(), onclick: save }, 'הוספה');
  const input = h('input', {
    class: 'dadd-input',
    value: drafts[type] || '',
    placeholder: 'להוסיף…',
    'aria-label': `להוסיף ל${TYPES[type].label}`,
    enterkeyhint: 'done',
    autocomplete: 'off',
    oninput: (e) => {
      drafts[type] = e.target.value;
      btn.hidden = !drafts[type].trim();
    },
    onkeydown: (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        save();
      }
    },
  });
  if (refocus === type) {
    refocus = null;
    setTimeout(() => input.focus({ preventScroll: true }));
  }
  return h(
    'div',
    { class: 'dadd' },
    h('span', { class: 'dadd-plus', 'aria-hidden': 'true' }, '+'),
    input,
    btn,
  );
}
