import { addDays, fromStr, hebrewDayMonth, daysBetween } from './dates.js';

// Spread events (some repeating) over the days [start, end).
// Each occurrence carries its own date and a key; editing still works on the one stored event.
export function occurrences(events, start, end) {
  const out = [];
  for (const ev of events) {
    const span = ev.span || 1;
    // A multi-day all-day event shows on each of its days.
    for (const first of starts(ev, addDays(start, -(span - 1)), end)) {
      for (let i = 0; i < span; i++) {
        const date = addDays(first, i);
        if (date >= start && date < end) out.push({ ...ev, date, occ: first, key: `${ev.id}|${date}` });
      }
    }
  }
  return out;
}

function starts(ev, start, end) {
  const skip = new Set(ev.skip ?? []);
  const keep = (d) => d >= ev.date && d >= start && d < end && !skip.has(d) && (!ev.until || d <= ev.until);
  const repeat = ev.repeat || 'none';
  if (repeat === 'none') return keep(ev.date) ? [ev.date] : [];
  if (repeat === 'hebrew') {
    const target = hebrewDayMonth(ev.date);
    const out = [];
    for (let d = start; d < end; d = addDays(d, 1)) if (keep(d) && hebrewDayMonth(d) === target) out.push(d);
    return out;
  }
  const out = [];
  const base = fromStr(ev.date);
  for (let d = start < ev.date ? ev.date : start; d < end; d = addDays(d, 1)) {
    if (!keep(d)) continue;
    const x = fromStr(d);
    if (
      repeat === 'daily' ||
      (repeat === 'weekly' && daysBetween(ev.date, d) % 7 === 0) ||
      (repeat === 'monthly' && x.getDate() === base.getDate()) ||
      (repeat === 'yearly' && x.getDate() === base.getDate() && x.getMonth() === base.getMonth())
    ) {
      out.push(d);
    }
  }
  return out;
}

// Sort by day, all-day first, then by time.
export const byWhen = (a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '');
