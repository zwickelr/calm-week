import { getState, update } from './store.js';
import * as gcal from './gcal.js';
import { uid } from './util.js';
import { colorHex } from './colors.js';

// Calendar events. Google is the truth once connected; until then (or offline)
// new events wait on the phone and are sent to Google on the next connect.

// Tells the app to reload the week from Google after a change there.
const changed = () => window.dispatchEvent(new Event('cal-changed'));

const pick = ({ title, date, time, end, span, colorId }) => ({
  title,
  date,
  time: time || null,
  end: time ? end || null : null,
  span: time ? 1 : span || 1,
  colorId: colorId || null,
});

// Waiting events, shaped like the Google ones for the week view.
export function localEvents(start, end) {
  return getState()
    .events.filter((e) => e.date >= start && e.date < end)
    .map((e) => ({ ...e, key: `local|${e.id}`, localId: e.id, editable: true, color: colorHex(e.colorId) }));
}

// ev: the event being edited (from the week view), or null for a new one.
export async function saveEvent(ev, fields) {
  const f = pick(fields);
  if (ev?.gId) {
    await gcal.patchEvent(ev.calId, ev.gId, f);
    changed();
    return;
  }
  if (gcal.isConnected()) {
    try {
      await gcal.createEvent(f);
      if (ev?.localId) dropLocal(ev.localId);
      changed();
      return;
    } catch {
      // Offline: keep it on the phone and send it later.
    }
  }
  update((s) => {
    const cur = ev?.localId && s.events.find((x) => x.id === ev.localId);
    if (cur) Object.assign(cur, f);
    else s.events.push({ id: uid(), ...f });
  });
}

export async function deleteEvent(ev) {
  if (ev.gId) {
    await gcal.deleteEvent(ev.calId, ev.gId);
    changed();
  } else dropLocal(ev.localId);
}

function dropLocal(id) {
  update((s) => {
    s.events = s.events.filter((x) => x.id !== id);
  });
}

// After connecting (and on each open): send waiting events to Google.
export async function pushPending() {
  if (!gcal.isConnected()) return;
  for (const e of [...getState().events]) {
    await gcal.createEvent(pick(e));
    dropLocal(e.id);
  }
}
