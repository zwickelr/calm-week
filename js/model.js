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
  { key: 'buy', kind: 'shop', label: 'כיף לקנות', card: '#80E1FF', placeholder: 'אגרטל, חומרי יצירה…' },
];
// Colors a list can take, from the list's "⋯" menu: the brand colors plus soft ones that fit them.
export const LIST_PALETTE = [
  ['#dcee6b', 'ליים'],
  ['#bcadf4', 'לילך'],
  ['#d6cdf8', 'לילך בהיר'],
  ['#ffad99', 'אלמוג'],
  ['#f3dcc0', 'אפרסק'],
  ['#ffe082', 'צהוב'],
  ['#8ef0c6', 'מנטה'],
  ['#80e1ff', 'תכלת'],
  ['#ffc6e5', 'ורוד'],
  ['#fbfbf9', 'לבן'],
];
const CARD_HEX = { lime: '#dcee6b', lilac: '#bcadf4', white: '#fbfbf9', teal: '#c3efe8', peach: '#f3dcc0' };
export const cardHex = (card) => (card?.startsWith('#') ? card.toLowerCase() : CARD_HEX[card] ?? '#fbfbf9');

export const SHOP_LISTS = { groceries: 'סופר', buy: 'כיף לקנות' };

export const IDEA_STATUS = {
  captured: 'נשמר',
  exploring: 'בודקת',
  progress: 'בתהליך',
};

export const TASK_TAGS = ['בריאות', 'סידורים', 'אדמין', 'אישי'];
