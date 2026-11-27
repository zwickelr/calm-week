import { h } from './dom.js';
import { getState, replaceAll, subscribe } from './store.js';
import { openSheet, toast } from './sheet.js';
import { todayStr } from './dates.js';

// Backup, two ways:
// 1. Automatic: a copy of the last 7 days in this browser, against accidental deletes.
// 2. A file she saves (to iCloud Files) and can restore from, e.g. on a new phone.
const SNAP_KEY = 'calm-week-snapshots';
let timer = null;

export function startAutoBackup() {
  navigator.storage?.persist?.().catch(() => {});
  subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(snapshot, 4000);
  });
}

function snapshot() {
  try {
    const snaps = JSON.parse(localStorage.getItem(SNAP_KEY) || '{}');
    snaps[todayStr()] = getState();
    const keep = Object.keys(snaps).sort().slice(-7);
    localStorage.setItem(SNAP_KEY, JSON.stringify(Object.fromEntries(keep.map((k) => [k, snaps[k]]))));
  } catch {
    // Out of room: the saved file still has it.
  }
}

async function saveFile() {
  const name = `rotemly-${todayStr()}.json`;
  const file = new File([JSON.stringify(getState(), null, 1)], name, { type: 'application/json' });
  // On the iPhone this opens the share sheet, where "Save to Files" puts it in iCloud.
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = h('a', { href: URL.createObjectURL(file), download: name });
  document.body.append(a);
  a.click();
  a.remove();
}

function restore(file, close) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || (!Array.isArray(data.items) && !Array.isArray(data.tasks))) throw new Error('not a backup');
      replaceAll(data);
      close();
      toast('הכל חזר מהגיבוי 🌿');
    } catch {
      toast('זה לא נראה כמו קובץ גיבוי של Rotemly');
    }
  };
  reader.readAsText(file);
}

export function openBackup() {
  const s = getState();
  openSheet((close) =>
    h(
      'div',
      { class: 'sheet-body' },
      h('h2', { class: 'sheet-title' }, 'גיבוי'),
      h('p', { class: 'soft' }, `הכל שמור בטלפון הזה: ${s.items.length} פריטים ו-${s.events.length} אירועים. כדאי לשמור קובץ גיבוי ב-iCloud מדי פעם.`),
      h('button', { class: 'btn', onclick: saveFile }, 'לשמור קובץ גיבוי'),
      h(
        'label',
        { class: 'btn quiet file-btn' },
        'לשחזר מקובץ',
        h('input', { type: 'file', accept: '.json,application/json', onchange: (e) => e.target.files[0] && restore(e.target.files[0], close) }),
      ),
      h('p', { class: 'hint' }, 'שחזור מחליף את מה שיש עכשיו בטלפון במה שבקובץ.'),
    ),
  );
}
