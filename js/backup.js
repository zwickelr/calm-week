import { getState, replaceAll, subscribe } from './store.js';
import * as gcal from './gcal.js';

// Automatic backup, nothing to press:
// 1. Ask the browser to keep this app's data (not clear it when space runs low).
// 2. A copy of the last 7 days in this browser, against accidental deletes.
// 3. Once Google is connected: a copy in a hidden app folder in her Google Drive,
//    so a new phone gets everything back on the first connect.
const SNAP_KEY = 'calm-week-snapshots';
const FILE = 'calm-week.json';
const DRIVE = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
let timer = null;
let fileId = null;

export function startAutoBackup() {
  navigator.storage?.persist?.().catch(() => {});
  subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(backupNow, 4000);
  });
  if (gcal.isConnected()) restoreFromDrive().catch(() => {});
}

function backupNow() {
  const state = getState();
  snapshot(state);
  if (gcal.isConnected()) uploadToDrive(state).catch(() => {});
}

function snapshot(state) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const snaps = JSON.parse(localStorage.getItem(SNAP_KEY) || '{}');
    snaps[day] = state;
    const keep = Object.keys(snaps).sort().slice(-7);
    localStorage.setItem(SNAP_KEY, JSON.stringify(Object.fromEntries(keep.map((k) => [k, snaps[k]]))));
  } catch {
    // Out of room: the Drive copy still has it.
  }
}

async function findFile() {
  if (fileId) return fileId;
  const q = new URLSearchParams({ spaces: 'appDataFolder', q: `name='${FILE}'`, fields: 'files(id)' });
  const res = await gcal.authFetch(`${DRIVE}?${q}`);
  fileId = (await res.json()).files?.[0]?.id ?? null;
  return fileId;
}

async function uploadToDrive(state) {
  const id = await findFile();
  const body = JSON.stringify(state);
  if (id) {
    await gcal.authFetch(`${UPLOAD}/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body });
    return;
  }
  const meta = { name: FILE, parents: ['appDataFolder'] };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }));
  form.append('file', new Blob([body], { type: 'application/json' }));
  const res = await gcal.authFetch(`${UPLOAD}?uploadType=multipart&fields=id`, { method: 'POST', body: form });
  fileId = (await res.json()).id;
}

// Take the Drive copy when it's newer, or when this phone only has the starter examples.
export async function restoreFromDrive() {
  const id = await findFile();
  if (!id) return uploadToDrive(getState());
  const remote = await (await gcal.authFetch(`${DRIVE}/${id}?alt=media`)).json();
  const local = getState();
  if (Array.isArray(remote?.tasks) && (local.seeded || (remote.savedAt ?? 0) > (local.savedAt ?? 0))) replaceAll(remote);
  else if ((local.savedAt ?? 0) > (remote.savedAt ?? 0)) await uploadToDrive(local);
}
