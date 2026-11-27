// Google Calendar's own 11 event colors (the ids and hexes Google's API uses),
// so an event has the same color in the app and in Google.
export const COLORS = {
  1: { hex: '#a4bdfc', name: 'לבנדר' },
  2: { hex: '#7ae7bf', name: 'מרווה' },
  3: { hex: '#dbadff', name: 'ענבים' },
  4: { hex: '#ff887c', name: 'פלמינגו' },
  5: { hex: '#fbd75b', name: 'בננה' },
  6: { hex: '#ffb878', name: 'מנדרינה' },
  7: { hex: '#46d6db', name: 'טווס' },
  8: { hex: '#e1e1e1', name: 'גרפיט' },
  9: { hex: '#5484ed', name: 'אוכמניות' },
  10: { hex: '#51b749', name: 'בזיליקום' },
  11: { hex: '#dc2127', name: 'עגבנייה' },
};

export const COLOR_IDS = Object.keys(COLORS);

// What each color means for her, shown under the swatch. Filled in once she decides,
// e.g. { 10: 'ספורט', 1: 'תורים' }.
export const COLOR_MEANING = {};

// Events with no color of their own (local, before Google is connected).
export const DEFAULT_COLOR = '#d6c8fb';

export const colorHex = (colorId, fallback = DEFAULT_COLOR) => COLORS[colorId]?.hex ?? fallback;

// Black or white text, whichever reads better on the color.
export function textOn(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  if (Number.isNaN(n)) return '#111';
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#111' : '#fff';
}
