// Thin line icons, drawn inline so they follow the text color.
const PATHS = {
  home: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
  calendar: 'M5 6.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1zM4 10.5h16M8.5 4v4M15.5 4v4',
  check: 'M4.5 6.5h15M4.5 12h9M4.5 17.5h7M15.5 16l2 2 3.5-4',
  cart: 'M3.5 5h2l2 10.5h10l2-7.5H7M9.5 19.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1zM16.5 19.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z',
  bulb: 'M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-.6c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M8 16 16 8M9.5 8H16v6.5',
  back: 'M15 6l-6 6 6 6',
  next: 'M9 6l6 6-6 6',
  repeat: 'M5 10V9a3 3 0 0 1 3-3h10l-3-3M19 14v1a3 3 0 0 1-3 3H6l3 3',
  trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 11v5M13.5 11v5',
  // Calendar views: a rounded calendar with rings; week = one bold row, month = a dot grid.
  week: [['M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM8 4v3.5M16 4v3.5M3 10h18', 1.6], ['M7 15h10', 3.4]],
  month: [['M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM8 4v3.5M16 4v3.5M3 10h18', 1.6], ['M7.5 13.3h.01M12 13.3h.01M16.5 13.3h.01M7.5 17h.01M12 17h.01M16.5 17h.01', 2.8]],
  dots: [['M6 12h.01M12 12h.01M18 12h.01', 3.2]],
  // Ideas: picked from the idea's words (see ideaIcon below).
  cup: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.8 1 .8 2 0 3M12.5 3.5c-.8 1 .8 2 0 3',
  vase: 'M9 3.5h6M10 3.5v3c-3 1.5-4.5 4-4 7.5.5 3.5 3 6 6 6s5.5-2.5 6-6c.5-3.5-1-6-4-7.5v-3M7 13h10',
  palette: [['M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-1 1.4-2s0-2.2 1.3-2.2H17a3.5 3.5 0 0 0 3.5-3.5C20.5 7.3 16.7 3.5 12 3.5z', 1.6], ['M8 11h.01M10.5 7.5h.01M14.5 7.5h.01M16.5 11h.01', 2.6]],
  music: 'M9 17.5V6l10-2v11.5M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  skate: 'M3 11.5h18c0 1.4-1 2.5-2.5 2.5h-13C4 14 3 12.9 3 11.5zM8.5 17.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM18.5 17.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z',
  leaf: 'M12 20.5v-8M12 12.5c0-5 3.5-8 8-8 0 5-3.5 8-8 8zM12 15c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5z',
  camera: 'M4 8h3l1.5-2.5h7L17 8h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  plane: 'M21 3 3 10.5l7 2.5 2.5 7zM10 13l11-10',
  pot: 'M4 10h16v4.5a5.5 5.5 0 0 1-5.5 5.5h-5A5.5 5.5 0 0 1 4 14.5zM2.5 10h19M9.5 6.5c-.8-1 .8-2 0-3M14.5 6.5c-.8-1 .8-2 0-3',
  ball: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM4.5 9c5 2 10 2 15 0M4.5 15c5-2 10-2 15 0',
  book: 'M12 6.5c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13',
  heart: 'M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z',
  sparkle: 'M12 3.5l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  save: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14',
};

export function icon(name, size = 22) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const parts = Array.isArray(PATHS[name]) ? PATHS[name] : [[PATHS[name], 1.6]];
  for (const [d, w] of parts) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', w);
    svg.append(p);
  }
  return svg;
}

// Words that point to an idea's icon (Hebrew and English, anywhere in the title).
// Hebrew plurals drop the final letter (עציץ → עציצים), so both forms are listed.
const IDEA_WORDS = [
  ['cup', ['תה', 'קומקום', 'קפה', 'tea', 'coffee']],
  ['vase', ['קרמיקה', 'אגרטל', 'כד ', 'pottery', 'vase', 'ceramic']],
  ['palette', ['צייר', 'ציור', 'לצבוע', 'אמנות', 'יצירה', 'גרפיטי', 'פוסטר', 'לעצב', 'עיצוב', 'paint', 'draw', 'art', 'design']],
  ['music', ['תופים', 'לתופף', 'גיטרה', 'מוזיקה', 'לשיר', 'פסנתר', 'הופעה', 'drum', 'music', 'guitar']],
  ['skate', ['סקייט', 'גלגיליות', 'skate']],
  ['leaf', ['עציץ', 'עציצ', 'צמח', 'צמחים', 'גינה', 'פרחים', 'פרח', 'plant', 'garden', 'flower']],
  ['camera', ['צילום', 'לצלם', 'מצלמה', 'וידאו', 'photo', 'camera', 'video']],
  ['plane', ['טיול', 'לטוס', 'חו"ל', 'נסיעה', 'לנסוע', 'חופשה', 'travel', 'trip', 'fly']],
  ['pot', ['לבשל', 'לאפות', 'עוגה', 'מתכון', 'בישול', 'אפייה', 'cook', 'bake', 'recipe']],
  ['ball', ['ספורט', 'ריצה', 'טניס', 'כושר', 'יוגה', 'פילאטיס', 'שחייה', 'sport', 'run', 'yoga']],
  ['book', ['ספר', 'לקרוא', 'לכתוב', 'ללמוד', 'קורס', 'book', 'read', 'write', 'learn']],
  ['heart', ['חברים', 'חברה', 'להתנדב', 'אהבה', 'משפחה', 'ילדים', 'friends', 'love', 'family']],
];

export function ideaIcon(title, size = 22) {
  const t = ` ${String(title).toLowerCase()} `;
  return icon(IDEA_WORDS.find(([, words]) => words.some((w) => t.includes(w)))?.[0] ?? 'sparkle', size);
}
