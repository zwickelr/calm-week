import { parseQuick } from '../js/parse.js';
import assert from 'node:assert/strict';
// 2026-10-25 is a Sunday.
const today = '2026-10-25';
const cases = [
  ['טניס בשלישי ב-18', { title: 'טניס', type: 'sport', date: '2026-10-27', time: '18:00' }],
  ['לקנות קומקום', { title: 'לקנות קומקום', type: 'buy', date: null, time: null }],
  ['תור לרופאת עור ביום חמישי ב 9:30', { title: 'תור לרופאת עור', type: 'errand', date: '2026-10-29', time: '09:30' }],
  ['קפה עם חברה מחר בשש וחצי', { title: 'קפה עם חברה', type: 'social', date: '2026-10-26', time: '18:30' }],
  ['חתונה של נועה 12/11 ב-19', { title: 'חתונה של נועה', type: 'fixed', date: '2026-11-12', time: '19:00' }],
  ['להזכיר ללירן להביא לי משהו מחר', { title: 'להזכיר ללירן להביא לי משהו', type: 'marker', date: '2026-10-26', time: null }],
  ['ללמוד תופים', { title: 'ללמוד תופים', type: 'someday', date: null }],
  ['לתכנן טקס תה', { type: 'idea' }],
  ['ללכת לחנות יצירה', { type: 'solo' }],
  ['ללכת לים בשבת בבוקר בעשר', { title: 'ללכת לים', type: 'social', date: '2026-10-31', time: '10:00' }],
  ['פילאטיס היום בשמונה בערב', { type: 'sport', date: '2026-10-25', time: '20:00' }],
  ['ללכת לוטרינר', { type: 'errand' }],
  ['סופר אונליין אמור להגיע ברביעי', { type: 'marker', date: '2026-10-28' }],
];
for (const [input, want] of cases) {
  const got = parseQuick(input, today);
  for (const [k, v] of Object.entries(want)) assert.equal(got[k], v, `${input} → ${k}: ${JSON.stringify(got)}`);
}
const r = parseQuick('לקפל כביסה כל 3 ימים', today);
assert.equal(r.everyDays, 3); assert.equal(r.title, 'לקפל כביסה');
assert.equal(parseQuick('טיול עם ג׳סי כל יומיים', today).everyDays, 2);
assert.equal(parseQuick('לנקות את הדירה כל שבוע', today).everyDays, 7);
console.log(`ok: ${cases.length + 3} cases`);
