import { GOOGLE_CLIENT_ID, MINE_CALENDAR } from './config.js';
import { getState, taskById, update } from './store.js';
import { TYPES } from './types.js';
import { addDays, addMinutes, toStr } from './dates.js';
import { hm } from './util.js';

// Google Calendar straight from the browser: reads every calendar, writes tasks into "שלי".
// Calendar, plus a hidden app-only folder in Drive for the automatic backup.
const SCOPE = 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com/calendar/v3';
const TOKEN_KEY = 'calm-week-gtoken';
const EVER_KEY = 'calm-week-gconnected';
const MINE_KEY = 'calm-week-gmine';
const CACHE_KEY = 'calm-week-gevents';

let token = null;
try {
  token = JSON.parse(localStorage.getItem(TOKEN_KEY));
} catch {
  token = null;
}

export const isConfigured = () => !!GOOGLE_CLIENT_ID;
export const isConnected = () => !!token && token.exp > Date.now() + 30000;
export const wasConnected = () => localStorage.getItem(EVER_KEY) === '1';

// Loaded up front so connect() can open Google's popup inside the tap (iOS blocks it otherwise).
export function preload() {
  if (!isConfigured() || window.google?.accounts?.oauth2) return;
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client';
  s.async = true;
  document.head.append(s);
}

export function connect() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) return reject(new Error('gis-not-loaded'));
    const client = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: SCOPE,
      prompt: wasConnected() ? '' : 'consent',
      callback: (r) => {
        if (r.error) return reject(r);
        token = { v: r.access_token, exp: Date.now() + r.expires_in * 1000 };
        localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
        localStorage.setItem(EVER_KEY, '1');
        resolve();
      },
      error_callback: reject,
    });
    client.requestAccessToken();
  });
}

export function disconnect() {
  if (token && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(token.v);
  token = null;
  [TOKEN_KEY, EVER_KEY, MINE_KEY].forEach((k) => localStorage.removeItem(k));
}

// Authorized fetch for other Google APIs (the Drive backup).
export async function authFetch(url, init = {}) {
  if (!isConnected()) throw Object.assign(new Error('auth'), { status: 401 });
  const res = await fetch(url, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${token.v}` } });
  if (!res.ok) throw Object.assign(new Error(`google ${res.status}`), { status: res.status });
  return res;
}

async function api(path, { method = 'GET', body, query } = {}) {
  if (!isConnected()) throw Object.assign(new Error('auth'), { status: 401 });
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(query ?? {})) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token.v}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    token = null;
    localStorage.removeItem(TOKEN_KEY);
  }
  if (!res.ok) throw Object.assign(new Error(`gcal ${res.status}`), { status: res.status });
  return res.status === 204 ? null : res.json();
}

const enc = encodeURIComponent;

async function mineCalendar() {
  const cached = localStorage.getItem(MINE_KEY);
  if (cached) return cached;
  const list = await api('/users/me/calendarList', { query: { minAccessRole: 'owner' } });
  let cal = list.items.find((c) => c.summary === MINE_CALENDAR);
  if (!cal) cal = await api('/calendars', { method: 'POST', body: { summary: MINE_CALENDAR, timeZone: tz() } });
  localStorage.setItem(MINE_KEY, cal.id);
  return cal.id;
}

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function eventBody(t) {
  const summary = `${TYPES[t.type]?.emoji ?? ''} ${t.title}`.trim();
  const description = t.notes || '';
  if (t.time) {
    return {
      summary,
      description,
      start: { dateTime: `${t.date}T${t.time}:00`, timeZone: tz() },
      end: { dateTime: addMinutes(t.date, t.time, t.duration || 60), timeZone: tz() },
    };
  }
  return { summary, description, start: { date: t.date }, end: { date: addDays(t.date, 1) }, transparency: 'transparent' };
}

const setEventId = (id, gEventId) =>
  update((s) => {
    const t = s.tasks.find((x) => x.id === id);
    if (t) t.gEventId = gEventId;
  });

export async function syncTask(id) {
  if (!isConnected()) return;
  const t = taskById(id);
  if (!t) return;
  const cal = await mineCalendar();
  if (!t.date) {
    if (t.gEventId) {
      await deleteEvent(t.gEventId);
      setEventId(id, null);
    }
    return;
  }
  if (t.gEventId) {
    try {
      await api(`/calendars/${enc(cal)}/events/${t.gEventId}`, { method: 'PATCH', body: eventBody(t) });
      return;
    } catch (e) {
      if (e.status !== 404 && e.status !== 410) throw e;
    }
  }
  const ev = await api(`/calendars/${enc(cal)}/events`, { method: 'POST', body: eventBody(t) });
  setEventId(id, ev.id);
}

export async function deleteEvent(eventId) {
  if (!isConnected()) return;
  const cal = await mineCalendar();
  try {
    await api(`/calendars/${enc(cal)}/events/${eventId}`, { method: 'DELETE' });
  } catch (e) {
    if (e.status !== 404 && e.status !== 410) throw e;
  }
}

// After connecting: push every upcoming scheduled task that isn't in Google yet.
export async function syncAll(today) {
  for (const t of getState().tasks) if (t.date && t.date >= today && !t.done && !t.gEventId) await syncTask(t.id);
}

export async function addWeeklyReminder() {
  const cal = await mineCalendar();
  const d = new Date();
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  const date = toStr(d);
  await api(`/calendars/${enc(cal)}/events`, {
    method: 'POST',
    body: {
      summary: '☀️ 5 דקות לתכנן שבוע נעים',
      description: location.href.split('#')[0],
      start: { dateTime: `${date}T09:00:00`, timeZone: tz() },
      end: { dateTime: `${date}T09:10:00`, timeZone: tz() },
      recurrence: ['RRULE:FREQ=WEEKLY;BYDAY=SU'],
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 0 }] },
    },
  });
}

function mapEvents(e, cal, start, end) {
  const title = e.summary || '(בלי שם)';
  const color = cal.backgroundColor;
  if (e.start.date) {
    const out = [];
    for (let d = e.start.date; d < e.end.date; d = addDays(d, 1)) {
      if (d >= start && d < end) out.push({ id: e.id, title, date: d, time: null, color });
    }
    return out;
  }
  const s = new Date(e.start.dateTime);
  return [{ id: e.id, title, date: toStr(s), time: hm(s), end: hm(new Date(e.end.dateTime)), color }];
}

// Everything on the calendars in [start, end), minus the events that are our own tasks.
export async function listRange(start, end) {
  const own = new Set(getState().tasks.map((t) => t.gEventId).filter(Boolean));
  const cals = (await api('/users/me/calendarList')).items.filter((c) => c.selected !== false && !c.hidden);
  const timeMin = new Date(`${start}T00:00:00`).toISOString();
  const timeMax = new Date(`${end}T00:00:00`).toISOString();
  const lists = await Promise.all(
    cals.map((c) =>
      api(`/calendars/${enc(c.id)}/events`, {
        query: { timeMin, timeMax, singleEvents: 'true', orderBy: 'startTime', maxResults: '250' },
      })
        .then((r) => r.items.filter((e) => e.status !== 'cancelled' && !own.has(e.id)).flatMap((e) => mapEvents(e, c, start, end)))
        .catch(() => []),
    ),
  );
  const events = lists.flat();
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ start, events }));
  } catch {
    // Cache is a nicety only.
  }
  return events;
}

export function cachedEvents(start) {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY));
    return c?.start === start ? c.events : [];
  } catch {
    return [];
  }
}
