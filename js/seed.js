import { uid } from './util.js';
import { newItem } from './store.js';

// First-run content from her own examples, so the app never opens empty.
const item = (kind, title, extra = {}) => newItem({ id: uid(), kind, title, ...extra });

export function seed() {
  return {
    items: [
      item('task', 'לקבוע תור לרופאת עור', { tags: ['בריאות'], priority: 'soon', avoiding: true }),
      item('task', 'לבדוק שיעורי ציור', { tags: ['אישי'] }),
      item('shop', 'חלב', { list: 'groceries' }),
      item('shop', 'מרשם לתרופה', { list: 'essentials', priority: 'soon' }),
      item('shop', 'אגרטל', { list: 'fun' }),
      item('shop', 'קומקום', { list: 'fun' }),
      item('idea', 'לעצב ספר על תה', { status: 'exploring' }),
      item('idea', 'לתכנן טקס תה לחברים'),
      item('dream', 'ללמוד לתופף'),
      item('dream', 'ללמוד סקייטבורד'),
    ],
    events: [],
    prefs: {},
  };
}
