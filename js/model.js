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

// The lists on the main tab. She can add her own (stored in state.lists, kind 'task').
// Shopping lists hold kind 'shop' items, which open no details window.
export const DEFAULT_LISTS = [
  { key: 'fun', kind: 'task', label: 'כיף לעשות', card: 'lime', placeholder: 'סדנה, טיול, לפגוש חברה…' },
  { key: 'chores', kind: 'task', label: 'סידורים', card: 'lilac', placeholder: 'לקבוע תור, להתקשר, לחדש…' },
  { key: 'groceries', kind: 'shop', label: 'סופר', card: 'white', placeholder: 'חלב, לחם…' },
  { key: 'buy', kind: 'shop', label: 'כיף לקנות', card: '#FFAD99', showColor: true, placeholder: 'אגרטל, חומרי יצירה…' },
];
// Colors a list can take; tapping a list's title moves to the next one. Named ones are the
// brand cards, hex ones are colors she is trying out.
export const LIST_COLORS = ['#FFAD99', '#FFB5A7', '#FFD670', '#FFE082', 'lime', 'lilac', 'teal', 'white'];

export const SHOP_LISTS = { groceries: 'סופר', buy: 'כיף לקנות' };

export const IDEA_STATUS = {
  captured: 'נשמר',
  exploring: 'בודקת',
  progress: 'בתהליך',
};

export const TASK_TAGS = ['בריאות', 'סידורים', 'אדמין', 'אישי'];
