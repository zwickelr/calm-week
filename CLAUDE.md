# Rotemly (repo: calm-week) — notes for Claude

A personal task manager for one person (the owner), named "Rotemly". Live at https://zwickelr.github.io/calm-week/,
used as a home-screen web app on her iPhone. She is not a developer: explain simply, make the
changes yourself, and say in short what you plan before changing things. She writes in Hebrew
and English; reply in the language she uses.

## Hard rules
- Nothing related to her workplace: no work accounts, registries, links, tools or names.
  (She asked about syncing a work calendar; the answer was no, personal only.)
- Plain HTML/CSS/ES modules. No npm, no build step, no frameworks.
- Hebrew UI, right to left (calendar grids are `dir=ltr`, Sunday on the left, like Google Calendar).
- Calm and not intimidating. It should gently push her to do more, never guilt her.
- Pushing to `main` deploys to GitHub Pages. `sw.js` is network-first, so the phone gets
  updates on the next open; the cache only keeps it working offline.

## Design
Her reference (a soft "learning app" shot): off-white ground (#f1f0ed), big rounded cards (32px)
in lime (#dcee6b) and lavender (#bcadf4), white round icon buttons with ↗, light large Heebo
type (300 for titles), a floating dark translucent pill tab bar with a black active circle, and a
lime round "+" next to it. Tokens at the top of `css/app.css`. Line icons in `js/icons.js`.

## What's in the app (and decisions she made)
Her own calendar, no Google (she chose this; Google Cloud asked for a card). Five tabs:
- היום (`sections.js` TodayView): today's events, tasks due today/overdue, urgent tasks and
  shopping, the next 7 days. Backup button (↓) at the top.
- יומן (`calendar.js`): 3 days / week / month. Hours in a scrolling window that opens an hour
  before now. Tap an empty slot or a day to add; tap an event to edit. Category filter chips.
- משימות: filters הכל / היום / בקרוב / באיחור / דוחה ("things I'm avoiding" is a flag) / הושלמו.
  Tasks have due date, priority (דחוף / בקרוב / מתי שהוא), tags, steps (subtasks), notes.
  "להפוך לאירוע ביומן" creates the event and marks the task done (no duplicate).
- קניות: three lists (סופר ומכולת, חשוב וסידורים, כיף ונחמד שיהיה). The list is what it is;
  priority and need-by date are separate. Bought items fold into "נקנו".
- רעיונות: ideas (status נשמר / בודקת / בתהליך, tags) and dreams, as tiles. Either can be
  promoted to a task in place (same record, notes kept).
- "+" quick add: choose task / event / shopping / idea / dream; only that type's fields show.

Calendar categories (`js/model.js`): בריאות ותורים, ספורט וכושר, חברים ומשפחה (weddings),
הופעות ובילויים, זמן לעצמי, תזכורות ודדליינים (black, stands out), ימים שנתיים. Optional.
Repeats: daily, weekly, monthly, yearly, and yearly by the Hebrew date (memorial days / אזכרה),
see `js/recur.js`. Deleting a repeating event asks "רק הפעם" (adds to `skip`) or the whole series.

Limits she knows about: no notifications when the app is closed (would need a server);
data lives on the phone, so she saves a backup file to iCloud from the backup button.

## Data
localStorage `calm-week-v1`, `{ v: 2, items, events, prefs }` (shapes documented in `js/store.js`).
`migrate()` upgrades older data (v1 `tasks` with old list types) without losing anything.
Starter examples in `js/seed.js`. Local snapshots of the last 7 days in `calm-week-snapshots`.

## The chameleon
An original, cute turquoise chameleon (`js/mascot.js`), drawn as one inline SVG whose colors
come from CSS variables, so it can change color (teal, lime, lilac, peach, pink) with a fade.
`Chameleon({ size, color })` makes one anywhere. For now it's a small overlay above the "+":
it takes each tab's color, and a tap switches it to the next color. She'll pick more places later.
Not a copy of her reference pictures (a green app icon and a wizard chameleon); no wizard hat.

## Still to decide with her
Whether reminders matter enough to add a push service; any tweaks to categories and lists.

## Checks
No test suite. Check changes by serving the folder (`python3 -m http.server`) and clicking through
the tabs at iPhone size; `node --check js/*.js` catches syntax errors.
