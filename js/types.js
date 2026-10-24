// Only the three brand pastels (yellow, lilac, mint), their light tints, gray and black.
export const TYPES = {
  errand: { emoji: '🩺', label: 'סידורים ותורים', color: '#d6c8fb' },
  sport: { emoji: '🏃', label: 'ספורט', color: '#8ef0c6' },
  social: { emoji: '☕', label: 'כיף עם אנשים', color: '#fff35c' },
  fixed: { emoji: '🔒', label: 'קבוע ולא זז', color: '#141414' },
  solo: { emoji: '🎨', label: 'כיף לבד', color: '#ece4fd' },
  marker: { emoji: '📌', label: 'סימון ביומן', color: '#efefef' },
  someday: { emoji: '🌱', label: 'יום אחד', color: '#d3f9e7' },
  idea: { emoji: '💡', label: 'רעיונות', color: '#fff9b3' },
  buy: { emoji: '🛒', label: 'לקנות', color: '#efefef' },
};

export const TYPE_ORDER = Object.keys(TYPES);

// Types tied to a moment: once their day passes they are simply over.
export const MOMENT_TYPES = new Set(['errand', 'fixed', 'marker']);

// What the free-time suggestions draw from.
export const SUGGEST_TYPES = ['social', 'solo', 'sport', 'someday'];
