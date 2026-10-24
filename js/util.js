export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);

export const pad = (n) => String(n).padStart(2, '0');

export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function everyLabel(n) {
  if (n === 1) return 'כל יום';
  if (n === 2) return 'כל יומיים';
  if (n === 7) return 'כל שבוע';
  if (n === 14) return 'כל שבועיים';
  return `כל ${n} ימים`;
}

export function agoLabel(days) {
  if (days == null) return 'עוד לא';
  if (days <= 0) return 'היום';
  if (days === 1) return 'אתמול';
  if (days === 2) return 'שלשום';
  return `לפני ${days} ימים`;
}
