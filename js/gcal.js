import { GOOGLE_CLIENT_ID } from './config.js';
import { addDays, addMinutes, daysBetween, toStr } from './dates.js';
import { hm } from './util.js';
import { colorHex } from './colors.js';

// Google Calendar straight from the browser, both ways: reads every calendar she sees in
// Google, and adds, edits and deletes events there. New events go to her main calendar.
// Calendar, plus a hidden app-only folder in Drive for the automatic backup.
const SCOPE = 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com/calendar/v3';
const TOKEN_KEY = 'calm-week-gtoken';
const EVER_KEY = 'calm-week-gconnected';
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
  [TOKEN_KEY, EVER_KEY].forEach((k) => localStorage.removeItem(k));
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
const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// fields: { title, date, time, end, span, colorId }. No time = all day (span days long).
function when(f) {
  if (f.time) {
    const endDay = f.end && f.end > f.time ? f.date : addDays(f.date, 1);
    return {
      start: { dateTime: `${f.date}T${f.time}:00`, timeZone: tz() },
      end: { dateTime: f.end ? `${endDay}T${f.end}:00` : addMinutes(f.date, f.time, 60), timeZone: tz() },
    };
  }
  return { start: { date: f.date }, end: { date: addDays(f.date, f.span || 1) } };
}

// A PATCH merges, so it clears what it doesn't set (switching between all-day and timed).
function eventBody(f, { patch = false } = {}) {
  const { start, end } = when(f);
  if (patch) for (const x of [start, end]) for (const k of ['date', 'dateTime', 'timeZone']) x[k] ??= null;
  const b = { summary: f.title, start, end };
  if (f.colorId) b.colorId = String(f.colorId);
  else if (patch) b.colorId = null;
  return b;
}

export const createEvent = (f) => api('/calendars/primary/events', { method: 'POST', body: eventBody(f) });

export const patchEvent = (calId, eventId, f) =>
  api(`/calendars/${enc(calId)}/events/${enc(eventId)}`, { method: 'PATCH', body: eventBody(f, { patch: true }) });

export async function deleteEvent(calId, eventId) {
  try {
    await api(`/calendars/${enc(calId)}/events/${enc(eventId)}`, { method: 'DELETE' });
  } catch (e) {
    if (e.status !== 404 && e.status !== 410) throw e;
  }
}

function mapEvents(e, cal, start, end) {
  const base = {
    key: `${cal.id}|${e.id}`,
    gId: e.id,
    calId: cal.id,
    editable: cal.accessRole === 'owner' || cal.accessRole === 'writer',
    title: e.summary || '(בלי שם)',
    colorId: e.colorId ?? null,
    color: colorHex(e.colorId, cal.backgroundColor),
  };
  if (e.start.date) {
    const out = [];
    const span = daysBetween(e.start.date, e.end.date);
    for (let d = e.start.date; d < e.end.date; d = addDays(d, 1)) {
      if (d >= start && d < end) out.push({ ...base, date: d, startDate: e.start.date, span, time: null, end: null });
    }
    return out;
  }
  const s = new Date(e.start.dateTime);
  return [{ ...base, date: toStr(s), time: hm(s), end: hm(new Date(e.end.dateTime)) }];
}

// Everything on her visible calendars in [start, end).
export async function listRange(start, end) {
  const cals = (await api('/users/me/calendarList')).items.filter((c) => c.selected !== false && !c.hidden);
  const timeMin = new Date(`${start}T00:00:00`).toISOString();
  const timeMax = new Date(`${end}T00:00:00`).toISOString();
  const lists = await Promise.all(
    cals.map((c) =>
      api(`/calendars/${enc(c.id)}/events`, {
        query: { timeMin, timeMax, singleEvents: 'true', orderBy: 'startTime', maxResults: '250' },
      })
        .then((r) => r.items.filter((e) => e.status !== 'cancelled').flatMap((e) => mapEvents(e, c, start, end)))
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
