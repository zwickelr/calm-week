export const TYPES = {
  errand: { emoji: '🩺', label: 'סידורים ותורים', color: '#9dbfd6' },
  sport: { emoji: '🏃', label: 'ספורט', color: '#a5cdaa' },
  social: { emoji: '☕', label: 'כיף עם אנשים', color: '#eab896' },
  fixed: { emoji: '🔒', label: 'קבוע ולא זז', color: '#cfadd0' },
  solo: { emoji: '🎨', label: 'כיף לבד', color: '#ead08c' },
  marker: { emoji: '📌', label: 'סימון ביומן', color: '#bfbedd' },
  someday: { emoji: '🌱', label: 'יום אחד', color: '#b3d6a8' },
  idea: { emoji: '💡', label: 'רעיונות', color: '#f1dc98' },
  buy: { emoji: '🛒', label: 'לקנות', color: '#a6ccd6' },
};

export const TYPE_ORDER = Object.keys(TYPES);

// Types tied to a moment: once their day passes they are simply over.
export const MOMENT_TYPES = new Set(['errand', 'fixed', 'marker']);

// What the free-time suggestions draw from.
export const SUGGEST_TYPES = ['social', 'solo', 'sport', 'someday'];
