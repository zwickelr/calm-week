import { addDays, dow, fromStr, toStr } from './dates.js';
import { pad } from './util.js';

// Turns one free-text Hebrew line ("טניס בשלישי ב-18") into a task, on the device, no AI.
const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const HOUR_WORDS = {
  'אחת עשרה': 11,
  'שתים עשרה': 12,
  אחת: 1,
  שתיים: 2,
  שתים: 2,
  שלוש: 3,
  ארבע: 4,
  חמש: 5,
  שש: 6,
  שבע: 7,
  שמונה: 8,
  תשע: 9,
  עשר: 10,
};

// First match wins, so more specific kinds come first.
const TYPE_STEMS = [
  ['buy', ['לקנות', 'קניות', 'להזמין']],
  ['idea', ['רעיון', 'רעיונות', 'לתכנן']],
  ['errand', ['וטרינר', 'רופא', 'תור', 'בנק', 'דואר', 'מוסך', 'ביטוח', 'שיננית', 'טיפול', 'סידור', 'סידורים', 'פגישה']],
  ['fixed', ['חתונה', 'סטנדאפ', 'הופעה', 'הצגה', 'טיסה', 'כנס', 'חינה', 'ברית']],
  ['sport', ['טניס', 'פילאטיס', 'כושר', 'אימון', 'ריצה', 'יוגה', 'שחייה', 'ספינינג']],
  ['marker', ['להזכיר', 'משלוח', 'חבילה', 'להגיע', 'מגיע', 'מגיעה', 'תזכורת']],
  ['social', ['להיפגש', 'קפה', 'ים', 'ארוחה', 'מסיבה', 'חברה', 'חברים', 'לבקר', 'דייט']],
  ['solo', ['יצירה', 'לצייר', 'ציור', 'חנות', 'לקרוא', 'סרט']],
  ['someday', ['ללמוד', 'מתישהו', 'להתנדב', 'לנסות']],
];
const PREFIXES = 'בלהומשכ';

// Hebrew has no \b in JS regexes, so words are bounded by whitespace.
const re = (body) => new RegExp(`(^|\\s)${body}(?=\\s|$)`);

function stemHit(text, stems) {
  const words = text
    .split(/\s+/)
    .map((w) => w.replace(/[.,!?״"׳':]/g, ''))
    .filter(Boolean);
  return words.some((w) => {
    const cands = PREFIXES.includes(w[0]) && w.length > 2 ? [w, w.slice(1)] : [w];
    return stems.some((st) => cands.some((c) => c === st || (st.length > 2 && c.startsWith(st))));
  });
}

export function guessType(title, hasDate) {
  const hit = TYPE_STEMS.find(([, stems]) => stemHit(title, stems));
  if (hit) return hit[0];
  return hasDate ? 'marker' : 'someday';
}

export function parseQuick(input, today) {
  let s = ` ${input.trim()} `;
  const out = { title: '', type: null, date: null, time: null, everyDays: null };
  const take = (regex, fn) => {
    const m = s.match(regex);
    if (!m) return false;
    s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`;
    fn(m);
    return true;
  };

  take(re('כל\\s+(יום|יומיים|שבוע|שבועיים|חודש|(\\d+)\\s*(ימים|יום|שבועות|שבוע))'), (m) => {
    const fixed = { יום: 1, יומיים: 2, שבוע: 7, שבועיים: 14, חודש: 30 };
    if (m[3]) out.everyDays = Number(m[3]) * (m[4].startsWith('שבוע') ? 7 : 1);
    else out.everyDays = fixed[m[2]];
  });

  take(re('(?:ב-?)?(\\d{1,2})[./](\\d{1,2})'), (m) => {
    const t = fromStr(today);
    let d = new Date(t.getFullYear(), Number(m[3]) - 1, Number(m[2]));
    if (toStr(d) < today) d = new Date(t.getFullYear() + 1, Number(m[3]) - 1, Number(m[2]));
    out.date = toStr(d);
  });
  if (!out.date) {
    take(re('(היום|מחרתיים|מחר)'), (m) => {
      out.date = addDays(today, { היום: 0, מחר: 1, מחרתיים: 2 }[m[2]]);
    });
  }
  if (!out.date) {
    take(re(`(?:ביום\\s+|יום\\s+|ב)?(${DAY_NAMES.join('|')})`), (m) => {
      out.date = addDays(today, (DAY_NAMES.indexOf(m[2]) - dow(today) + 7) % 7);
    });
  }

  let morning = false;
  let evening = false;
  take(re('(בבוקר)'), () => (morning = true));
  take(re('(בערב|בלילה|אחה"צ|אחה״צ|אחר הצהריים|בצהריים)'), () => (evening = true));

  let hh = null;
  let mm = 0;
  const numbered =
    take(re('(?:בשעה\\s+|ב-?\\s?)?(\\d{1,2}):(\\d{2})'), (m) => {
      hh = Number(m[2]);
      mm = Number(m[3]);
    }) ||
    take(re('(?:בשעה\\s+|ב-?\\s?)(\\d{1,2})'), (m) => {
      if (Number(m[2]) <= 24) hh = Number(m[2]);
    });
  if (!numbered) {
    take(re(`(?:בשעה\\s+|ב)(${Object.keys(HOUR_WORDS).join('|')})(\\s+וחצי|\\s+ורבע)?`), (m) => {
      hh = HOUR_WORDS[m[2]];
      if (m[3]) mm = m[3].includes('חצי') ? 30 : 15;
    });
  }
  if (hh != null) {
    // "בשש" almost always means the evening; "בבוקר" says otherwise.
    if (!morning && (evening ? hh < 12 : hh >= 1 && hh <= 7)) hh += 12;
    if (hh === 24) hh = 0;
    out.time = `${pad(hh)}:${pad(mm)}`;
  }

  out.title = s.replace(/\s+/g, ' ').trim() || input.trim();
  out.type = guessType(out.title, !!out.date);
  return out;
}
