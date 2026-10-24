import { h } from './dom.js';
import { getState, replaceAll } from './store.js';
import { todayStr } from './dates.js';
import * as gcal from './gcal.js';
import { openSheet, toast } from './sheet.js';
import { openPlanning } from './planning.js';

export const EVENTS_CHANGED = 'calm:events';

export function openSettings() {
  openSheet((close) => {
    const body = h('div', { class: 'sheet-body' });
    const paint = () => body.replaceChildren(h('h2', { class: 'sheet-title' }, 'הגדרות'), GoogleSection(paint), BackupSection(close), PlanSection(close));
    paint();
    return body;
  });
}

function GoogleSection(paint) {
  let content;
  if (!gcal.isConfigured()) {
    content = h('p', { class: 'soft' }, 'החיבור לגוגל קלנדר עוד לא הוגדר. זה השלב האחרון בהקמה.');
  } else if (gcal.isConnected()) {
    content = h(
      'div',
      { class: 'row' },
      h('span', {}, 'מחובר ✓'),
      h(
        'button',
        {
          class: 'mini',
          onclick: () => {
            gcal.disconnect();
            window.dispatchEvent(new Event(EVENTS_CHANGED));
            paint();
          },
        },
        'להתנתק',
      ),
    );
  } else {
    content = h(
      'button',
      {
        class: 'btn wide',
        onclick: async () => {
          try {
            await gcal.connect();
            await gcal.syncAll(todayStr());
            window.dispatchEvent(new Event(EVENTS_CHANGED));
            toast('מחובר לגוגל קלנדר 🌿');
          } catch {
            toast('החיבור לא הצליח. אפשר לנסות שוב.');
          }
          paint();
        },
      },
      gcal.wasConnected() ? 'להתחבר שוב לגוגל קלנדר' : 'להתחבר לגוגל קלנדר',
    );
  }
  return h('section', { class: 'settings-block' }, h('h3', { class: 'group-title' }, '📅 גוגל קלנדר'), content);
}

function BackupSection(close) {
  const file = h('input', {
    type: 'file',
    accept: 'application/json',
    class: 'hidden-file',
    onchange: async (e) => {
      try {
        const data = JSON.parse(await e.target.files[0].text());
        if (!Array.isArray(data.tasks)) throw new Error('bad');
        replaceAll(data);
        toast('הגיבוי שוחזר');
        close();
      } catch {
        toast('הקובץ הזה לא נראה כמו גיבוי');
      }
    },
  });
  const download = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `שבוע-רגוע-${todayStr()}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return h(
    'section',
    { class: 'settings-block' },
    h('h3', { class: 'group-title' }, '💾 גיבוי'),
    h('p', { class: 'soft small' }, 'הכול נשמר רק בטלפון הזה. גיבוי מדי פעם שומר עלייך.'),
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'mini', onclick: download }, 'לשמור גיבוי'),
      h('button', { class: 'mini', onclick: () => file.click() }, 'לשחזר מגיבוי'),
      file,
    ),
  );
}

function PlanSection(close) {
  return h(
    'section',
    { class: 'settings-block' },
    h('h3', { class: 'group-title' }, '☀️ תכנון שבועי'),
    h(
      'button',
      {
        class: 'mini',
        onclick: () => {
          close();
          setTimeout(openPlanning, 250);
        },
      },
      'לתכנן את השבוע עכשיו',
    ),
  );
}
