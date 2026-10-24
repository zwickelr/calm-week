import { h } from './dom.js';
import { TYPES, TYPE_ORDER } from './types.js';
import { addDays, dow, HEB_DAYS, shortDate } from './dates.js';

export function TypeChips(selected, onPick) {
  return h(
    'div',
    { class: 'chips' },
    TYPE_ORDER.map((k) =>
      h(
        'button',
        { class: `chip${k === selected ? ' on' : ''}`, onclick: () => onPick(k) },
        `${TYPES[k].emoji} ${TYPES[k].label}`,
      ),
    ),
  );
}

export function WhenChips(date, onPick, { today, noneLabel = 'בלי יום' }) {
  const opts = noneLabel ? [[null, noneLabel]] : [];
  opts.push([today, 'היום'], [addDays(today, 1), 'מחר']);
  for (let i = 2; i < 7; i++) {
    const d = addDays(today, i);
    opts.push([d, HEB_DAYS[dow(d)]]);
  }
  const other = !!date && !opts.some(([v]) => v === date);
  return h(
    'div',
    { class: 'chips' },
    opts.map(([v, label]) =>
      h('button', { class: `chip${v === date ? ' on' : ''}`, onclick: () => onPick(v) }, label),
    ),
    h(
      'label',
      { class: `chip picker${other ? ' on' : ''}` },
      other ? shortDate(date) : 'תאריך אחר',
      h('input', {
        type: 'date',
        value: other ? date : '',
        min: today,
        'aria-label': 'תאריך אחר',
        onchange: (e) => e.target.value && onPick(e.target.value),
      }),
    ),
  );
}

export function TimeField(time, onPick) {
  return h(
    'div',
    { class: 'time-row' },
    h('span', { class: 'label inline' }, 'שעה'),
    h('input', {
      type: 'time',
      class: 'field time',
      value: time || '',
      'aria-label': 'שעה',
      onchange: (e) => onPick(e.target.value || null),
    }),
    time ? h('button', { class: 'mini', onclick: () => onPick(null) }, 'בלי שעה') : h('span', { class: 'soft small' }, 'לא חובה'),
  );
}
