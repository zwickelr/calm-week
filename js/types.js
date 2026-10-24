// Pastel block colors; text on them is always dark.
export const TYPES = {
  errand: { emoji: '🩺', label: 'סידורים ותורים', color: '#b9dcff' },
  sport: { emoji: '🏃', label: 'ספורט', color: '#93f0c8' },
  social: { emoji: '☕', label: 'כיף עם אנשים', color: '#ffc8a8' },
  fixed: { emoji: '🔒', label: 'קבוע ולא זז', color: '#d9cbfa' },
  solo: { emoji: '🎨', label: 'כיף לבד', color: '#fff36b' },
  marker: { emoji: '📌', label: 'סימון ביומן', color: '#e6e1d8' },
  someday: { emoji: '🌱', label: 'יום אחד', color: '#c9f5a6' },
  idea: { emoji: '💡', label: 'רעיונות', color: '#fff9b8' },
  buy: { emoji: '🛒', label: 'לקנות', color: '#ffd6ec' },
};

export const TYPE_ORDER = Object.keys(TYPES);

// Types tied to a moment: once their day passes they are simply over.
export const MOMENT_TYPES = new Set(['errand', 'fixed', 'marker']);

// What the free-time suggestions draw from.
export const SUGGEST_TYPES = ['social', 'solo', 'sport', 'someday'];
