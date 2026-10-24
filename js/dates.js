import { pad } from './util.js';

// Dates are plain local 'YYYY-MM-DD' strings so they compare and store simply.
export const HEB_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export const toStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromStr(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const todayStr = () => toStr(new Date());

export function addDays(s, n) {
  const d = fromStr(s);
  d.setDate(d.getDate() + n);
  return toStr(d);
}

export const dow = (s) => fromStr(s).getDay();

// Israeli week: Sunday first.
export const startOfWeek = (s) => addDays(s, -dow(s));

export const weekDays = (start) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

export const daysBetween = (a, b) => Math.round((fromStr(b) - fromStr(a)) / 86400000);

export function shortDate(s) {
  const d = fromStr(s);
  return `${d.getDate()}.${d.getMonth() + 1}`;
}

export function dayLabel(s, today) {
  const diff = daysBetween(today, s);
  if (diff === 0) return 'היום';
  if (diff === 1) return 'מחר';
  if (diff > 1 && diff < 7) return HEB_DAYS[dow(s)];
  return `${HEB_DAYS[dow(s)]} ${shortDate(s)}`;
}

const HEB_MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

// "25–31 באוקטובר", or "29 בנובמבר – 5 בדצמבר" across months.
export function weekRangeLabel(start) {
  const a = fromStr(start);
  const b = fromStr(addDays(start, 6));
  if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ב${HEB_MONTHS[a.getMonth()]}`;
  return `${a.getDate()} ב${HEB_MONTHS[a.getMonth()]} – ${b.getDate()} ב${HEB_MONTHS[b.getMonth()]}`;
}

export function nowHM() {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function addMinutes(date, time, minutes) {
  const [h, m] = time.split(':').map(Number);
  const d = fromStr(date);
  d.setHours(h, m + minutes, 0, 0);
  return `${toStr(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}
