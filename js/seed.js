import { uid } from './util.js';

// First-run content: the examples from the original wish list, so the app never opens empty.
const task = (title, type) => ({
  id: uid(),
  title,
  type,
  date: null,
  time: null,
  notes: '',
  done: false,
  createdAt: Date.now(),
});

export function seed(today) {
  return {
    tasks: [
      task('תור לווטרינר', 'errand'),
      task('תור לרופאת עור', 'errand'),
      task('אימון בחדר כושר', 'sport'),
      task('אימון טניס', 'sport'),
      task('אימון פילאטיס', 'sport'),
      task('קפה עם חברה', 'social'),
      task('ללכת לים', 'social'),
      task('ללכת לחנות יצירה', 'solo'),
      task('לעשות יצירה בבית', 'solo'),
      task('ללמוד תופים', 'someday'),
      task('לעשות גרפיטי', 'someday'),
      task('להתנדב עם ילדים', 'someday'),
      task('לתכנן טקס תה', 'idea'),
      task('לתכנן שיעור ציור לחברים', 'idea'),
      task('רעיון לפוסטר', 'idea'),
      task('קומקום', 'buy'),
    ],
    routines: [
      { id: uid(), title: 'לקפל כביסה', emoji: '🧺', everyDays: 3, lastDone: today },
      { id: uid(), title: 'לנקות את הדירה', emoji: '🧽', everyDays: 7, lastDone: today },
      { id: uid(), title: 'טיול גדול עם ג׳סי', emoji: '🐕', everyDays: 2, lastDone: today },
    ],
    prefs: {},
  };
}
