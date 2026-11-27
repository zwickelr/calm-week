// What lives in the app. Items (tasks, shopping, ideas, dreams) and calendar events are
// separate kinds; an item can move between kinds in place, so nothing is ever duplicated.

export const KINDS = {
  task: { label: 'לעשות' },
  shop: { label: 'קנייה' },
  idea: { label: 'רעיון' },
  dream: { label: 'מתישהו' },
};

// Calendar categories: optional, each with its own flat color from the app's palette.
export const CATEGORIES = {
  health: { label: 'סידורים', color: '#d6c8fb' },
  sport: { label: 'ספורט', color: '#8ef0c6' },
  social: { label: 'כיף', color: '#fff35c' },
  me: { label: 'זמן לעצמי', color: '#bfe3ff' },
  remind: { label: 'תזכורות', color: '#ffc6e5' },
};
export const CATEGORY_ORDER = Object.keys(CATEGORIES);
// Categories that were merged away, and where their events went.
export const OLD_CATEGORY = { fun: 'social', annual: null };
export const NO_CATEGORY_COLOR = '#f1ecfd';

export const categoryColor = (c) => CATEGORIES[c]?.color ?? NO_CATEGORY_COLOR;

// Black or white text, whichever reads better on the color.
export function textOn(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  if (Number.isNaN(n)) return '#111';
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#111' : '#fff';
}

export const REPEATS = {
  none: 'לא חוזר',
  daily: 'כל יום',
  weekly: 'כל שבוע',
  monthly: 'כל חודש',
  yearly: 'כל שנה',
  hebrew: 'כל שנה לפי התאריך העברי',
};

export const PRIORITIES = {
  urgent: { label: 'דחוף', cls: 'p-urgent' },
  soon: { label: 'בקרוב', cls: 'p-soon' },
  whenever: { label: 'מתי שהוא', cls: 'p-whenever' },
};
export const PRIORITY_ORDER = ['urgent', 'soon', 'whenever'];
export const priorityRank = (p) => (p ? PRIORITY_ORDER.indexOf(p) : 3);

// The lists on the main tab. Groceries and "to buy" are both shopping items (kind 'shop').
export const LISTS = [
  { key: 'todo', kind: 'task', label: 'לעשות', hint: 'דברים שצריך לסגור, בלי שעה ביומן', placeholder: 'לקבוע תור, להתקשר, לבדוק…', card: 'lilac' },
  { key: 'groceries', kind: 'shop', list: 'groceries', label: 'סופר', hint: 'אוכל ודברים לבית', placeholder: 'חלב, לחם…', card: 'lime' },
  { key: 'buy', kind: 'shop', list: 'buy', label: 'לקנות', hint: 'כל מה שלא מהסופר, דחוף או סתם בא לי', placeholder: 'אגרטל, חומרי יצירה…', card: 'white' },
];
export const SHOP_LISTS = { groceries: 'סופר', buy: 'לקנות' };

export const IDEA_STATUS = {
  captured: 'נשמר',
  exploring: 'בודקת',
  progress: 'בתהליך',
};

export const TASK_TAGS = ['בריאות', 'סידורים', 'אדמין', 'אישי'];
