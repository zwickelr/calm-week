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

export function seed() {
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
    prefs: {},
  };
}
