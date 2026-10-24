import { h } from './dom.js';
import { getState } from './store.js';
import { TYPES, TYPE_ORDER } from './types.js';
import { setDone } from './actions.js';
import { openTaskEditor, openScheduleSheet } from './editor.js';

const countLabel = (n) => (n === 0 ? 'ריקה ונעימה' : n === 1 ? 'דבר טוב אחד' : `${n} דברים טובים`);

// Everything without a day. Closed, it only says how many good things are waiting.
export function DrawerView({ open, onToggle }) {
  const items = getState().tasks.filter((t) => !t.done && !t.date);
  const head = h(
    'button',
    { class: 'drawer-head', onclick: onToggle, 'aria-expanded': String(open) },
    h('span', { class: 'drawer-title' }, 'במגירה'),
    h('span', { class: 'soft' }, countLabel(items.length)),
    h('span', { class: `chev${open ? ' up' : ''}`, 'aria-hidden': 'true' }, '‹'),
  );
  if (!open) return h('section', { class: 'drawer' }, head);
  const groups = TYPE_ORDER.map((k) => [k, items.filter((t) => t.type === k)]).filter(([, l]) => l.length);
  return h(
    'section',
    { class: 'drawer open' },
    head,
    groups.map(([k, list]) =>
      h(
        'div',
        { class: 'group' },
        h('h3', { class: 'group-title' }, `${TYPES[k].emoji} ${TYPES[k].label}`),
        list.map(DrawerItem),
      ),
    ),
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
