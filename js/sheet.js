import { h } from './dom.js';

// Bottom sheet. build(close) returns the content; returns close().
export function openSheet(build, { onClose } = {}) {
  const root = document.getElementById('sheets');
  const backdrop = h('div', { class: 'backdrop' });
  const panel = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' });
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    backdrop.classList.remove('open');
    panel.classList.remove('open');
    setTimeout(() => {
      backdrop.remove();
      panel.remove();
      onClose?.();
    }, 220);
  };
  backdrop.addEventListener('click', close);
  panel.append(h('div', { class: 'grabber' }), build(close));
  root.append(backdrop, panel);
  requestAnimationFrame(() => {
    backdrop.classList.add('open');
    panel.classList.add('open');
  });
  return close;
}

// No pop-up messages at the bottom of the screen (she removed them all, undo included).
// Kept as a no-op so callers stay simple.
export function toast() {}
