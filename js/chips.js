import { h } from './dom.js';
import { TYPES, TYPE_ORDER } from './types.js';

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
