import { uid } from './util.js';
import { newItem } from './store.js';

// First-run content from her own examples, so the app never opens empty.
const item = (kind, title, extra = {}) => newItem({ id: uid(), kind, title, ...extra });

export function seed() {
  return {
    items: [
      item('task', 'לקבוע תור לרופאת עור', { list: 'chores', priority: 'soon' }),
      item('task', 'לבדוק שיעורי ציור', { list: 'fun' }),
      item('shop', 'חלב', { list: 'groceries' }),
            item('shop', 'אגרטל', { list: 'buy' }),
      item('shop', 'קומקום', { list: 'buy' }),
      item('idea', 'לעצב ספר על תה', { status: 'exploring' }),
      item('idea', 'לתכנן טקס תה לחברים'),
      item('dream', 'ללמוד לתופף'),
      item('dream', 'ללמוד סקייטבורד'),
    ],
    events: [],
    prefs: {},
  };
}
