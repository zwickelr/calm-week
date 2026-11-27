import { getState, subscribe } from './store.js';
import { todayStr } from './dates.js';

// Quiet automatic backup: a copy of the last 7 days in this browser, against accidental
// deletes. No button (she asked to remove the backup screen).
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
    // Out of room: skip this one.
  }
}
