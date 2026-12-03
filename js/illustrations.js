// Small illustrations for ideas, picked from the words in each idea. Flat brand colors with a
// dark outline, to match the chameleon. Each is a list of [shape, attributes] in a 64×64 box.
const INK = '#1d1530';
const C = { lime: '#dcee6b', lilac: '#bcadf4', sky: '#80e1ff', coral: '#ffad99', peach: '#f3dcc0', pink: '#ffc6e5', mint: '#8ef0c6', yellow: '#ffe082', white: '#ffffff' };
const p = (d, fill = 'none') => ['path', { d, fill }];
const c = (cx, cy, r, fill) => ['circle', { cx, cy, r, fill }];

const ART = {
  tea: [
    p('M10 50c0 3 9 5 20 5s20-2 20-5-9-4-20-4-20 1-20 4z', C.lilac),
    p('M15 27h30v9c0 8-7 14-15 14s-15-6-15-14z', C.white),
    p('M45 30h3a6 6 0 0 1 0 12h-4'),
    p('M24 21c-3-4 3-6 0-10M33 21c-3-4 3-6 0-10'),
  ],
  book: [
    p('M8 17c8-4 16-4 24 2v31c-8-5-16-5-24-1z', C.lime),
    p('M56 17c-8-4-16-4-24 2v31c8-5 16-5 24-1z', C.lilac),
    p('M14 26c4-1 8-1 12 1M14 33c4-1 8-1 12 1M38 27c4-2 8-2 12-1M38 34c4-2 8-2 12-1'),
  ],
  palette: [
    p('M32 9C18 9 8 19 8 31s9 22 22 22c4 0 5-3 4-5s0-6 4-6h6c7 0 12-5 12-11C56 18 46 9 32 9z', C.peach),
    c(21, 25, 4.5, C.pink), c(32, 19, 4.5, C.lime), c(43, 24, 4.5, C.sky), c(19, 37, 4.5, C.lilac),
  ],
  music: [
    p('M13 26v15c0 5 9 9 19 9s19-4 19-9V26', C.coral),
    ['ellipse', { cx: 32, cy: 26, rx: 19, ry: 7, fill: C.white }],
    p('M20 33v9M32 35v10M44 33v9'),
    p('M18 7l11 15M46 7L35 22'),
  ],
  skate: [
    p('M7 33h50c0 4-3 6-6 6H13c-3 0-6-2-6-6z', C.lime),
    p('M18 39v3M46 39v3'),
    c(18, 46, 4.5, C.lilac), c(46, 46, 4.5, C.lilac),
  ],
  plant: [
    p('M32 40c0-11-8-18-18-18 0 11 8 18 18 18z', C.mint),
    p('M32 40c0-13 8-22 19-22 0 13-8 22-19 22z', C.mint),
    p('M19 40h26l-3 15H22z', C.coral),
  ],
  camera: [
    p('M24 19l3-6h10l3 6', C.yellow),
    ['rect', { x: 9, y: 19, width: 46, height: 31, rx: 7, fill: C.sky }],
    c(32, 35, 10, C.white), c(32, 35, 4, C.lilac), c(47, 26, 2, INK),
  ],
  plane: [
    p('M7 33l50-20-15 37-9-13z', C.white),
    p('M33 37l24-24M33 37l-2 12 6-7'),
  ],
  vase: [
    p('M25 10h14v7c9 4 13 12 11 22-2 9-9 14-18 14s-16-5-18-14c-2-10 2-18 11-22z', C.peach),
    p('M15 33h34', 'none'),
    p('M18 41c5 2 9-2 14 0s9 2 14 0'),
  ],
  heart: [
    p('M32 53S9 39 9 24a12 12 0 0 1 23-5 12 12 0 0 1 23 5c0 15-23 29-23 29z', C.pink),
    p('M20 23a6 6 0 0 1 6-5'),
  ],
  cook: [
    p('M11 28h42v13c0 6-5 11-11 11H22c-6 0-11-5-11-11z', C.lilac),
    p('M8 28h48M27 22h10'),
    p('M24 15c-2-3 2-5 0-8M32 15c-2-3 2-5 0-8M40 15c-2-3 2-5 0-8'),
  ],
  sport: [
    c(32, 32, 21, C.mint),
    p('M14 22c10 6 26 6 36 0M14 42c10-6 26-6 36 0'),
  ],
  sparkle: [
    p('M30 8l6 17 17 6-17 6-6 17-6-17-17-6 17-6z', C.lime),
    p('M50 8l2 6 6 2-6 2-2 6-2-6-6-2 6-2z', C.lilac),
  ],
};

// Words that point to an illustration (Hebrew and English, matched anywhere in the title).
// Hebrew plurals drop the final letter (עציץ → עציצים), so both forms are listed.
const WORDS = [
  ['tea', ['תה', 'קומקום', 'tea']],
  ['vase', ['קרמיקה', 'אגרטל', 'כד ', 'פוטרי', 'pottery', 'vase', 'ceramic']],
  ['palette', ['צייר', 'ציור', 'לצבוע', 'אמנות', 'יצירה', 'גרפיטי', 'פוסטר', 'לעצב', 'עיצוב', 'paint', 'draw', 'art', 'design']],
  ['music', ['תופים', 'לתופף', 'גיטרה', 'מוזיקה', 'לשיר', 'פסנתר', 'הופעה', 'drum', 'music', 'guitar']],
  ['skate', ['סקייט', 'גלגיליות', 'אופניים', 'skate', 'bike']],
  ['plant', ['עציץ', 'עציצ', 'צמח', 'צמחים', 'גינה', 'פרחים', 'פרח', 'plant', 'garden', 'flower']],
  ['camera', ['צילום', 'לצלם', 'מצלמה', 'וידאו', 'photo', 'camera', 'video']],
  ['plane', ['טיול', 'לטוס', 'חו"ל', 'חול', 'נסיעה', 'לנסוע', 'חופשה', 'travel', 'trip', 'fly']],
  ['cook', ['לבשל', 'לאפות', 'עוגה', 'מתכון', 'בישול', 'אפייה', 'cook', 'bake', 'recipe']],
  ['sport', ['ספורט', 'ריצה', 'טניס', 'כושר', 'יוגה', 'פילאטיס', 'שחייה', 'sport', 'run', 'yoga']],
  ['book', ['ספר', 'לקרוא', 'לכתוב', 'ללמוד', 'קורס', 'book', 'read', 'write', 'learn']],
  ['heart', ['חברים', 'חברה', 'להתנדב', 'אהבה', 'משפחה', 'ילדים', 'friends', 'love', 'family']],
];

export function pickIllustration(title) {
  const t = ` ${String(title).toLowerCase()} `;
  return WORDS.find(([, words]) => words.some((w) => t.includes(w)))?.[0] ?? 'sparkle';
}

export function Illustration(title, size = 56) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'illo');
  for (const [tag, attrs] of ART[pickIllustration(title)]) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries({ stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs })) el.setAttribute(k, v);
    svg.append(el);
  }
  return svg;
}
