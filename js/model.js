// What lives in the app. Items (tasks, shopping, ideas, dreams) and calendar events are
// separate kinds; an item can move between kinds in place, so nothing is ever duplicated.

export const KINDS = {
  task: { label: 'משימה', plural: 'משימות' },
  event: { label: 'אירוע ביומן', plural: 'יומן' },
  shop: { label: 'קנייה', plural: 'קניות' },
  idea: { label: 'רעיון', plural: 'רעיונות' },
  dream: { label: 'חלום', plural: 'חלומות' },
};
export const KIND_ORDER = ['task', 'event', 'shop', 'idea', 'dream'];

// Calendar categories: optional, each with its own flat color from the app's palette.
export const CATEGORIES = {
  health: { label: 'בריאות ותורים', color: '#d6c8fb' },
  sport: { label: 'ספורט וכושר', color: '#8ef0c6' },
  social: { label: 'חברים ומשפחה', color: '#fff35c' },
  fun: { label: 'הופעות ובילויים', color: '#ffc6e5' },
  me: { label: 'זמן לעצמי', color: '#bfe3ff' },
  remind: { label: 'תזכורות ודדליינים', color: '#111111' },
  annual: { label: 'ימים שנתיים', color: '#e2e2e2' },
};
export const CATEGORY_ORDER = Object.keys(CATEGORIES);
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

export const SHOP_LISTS = {
  groceries: { label: 'סופר ומכולת', hint: 'אוכל ודברים לבית' },
  essentials: { label: 'חשוב וסידורים', hint: 'תרופות ודברים שצריך בזמן' },
  fun: { label: 'כיף ונחמד שיהיה', hint: 'יצירה, בית, תה' },
};
export const SHOP_ORDER = Object.keys(SHOP_LISTS);

export const IDEA_STATUS = {
  captured: 'נשמר',
  exploring: 'בודקת',
  progress: 'בתהליך',
};

export const TASK_TAGS = ['בריאות', 'סידורים', 'אדמין', 'אישי'];
