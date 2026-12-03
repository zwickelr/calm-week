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
Two tabs, icons only, in a white pill with a soft shadow: רשימות (main, default; lilac circle when
open) and רעיונות (lime circle). She removed the calendar tab; `calendar.js`, the event window and her
saved events are kept (not shown) in case she wants it back. The app icon is the chameleon in green
on soft lilac (`icons/`, made from `mascot-art.js`).
No general "+" anywhere: things are added where they belong.
- רשימות (`sections.js` ListsView): title, then a card per list, no counts and no subtitles:
  כיף לעשות (fun to-dos, lime), סידורים (not-fun to-dos, lilac), סופר (groceries, white),
  כיף לקנות (fun things to buy, bright blue #80E1FF), then her own lists (`state.lists`, "+ רשימה חדשה" at the
  bottom). Every list (built-in too) has a "⋯" menu (`openListMenu` in `editors.js`): rename, pick a
  color from `LIST_PALETTE` (brand lime/lilac plus soft lilac, coral, peach, yellow, mint, sky blue,
  pink, white), or delete (a red trash button beside the name). A list's `card` is a brand name or a hex color. Each list has an add row; the round ✓ shows only
  once something is typed (placeholders align right). Ticking fills the circle with ✓, then happy brand-color
  confetti (`confetti.js`: a pop from the circle plus a slow ~4s flutter of paper, stars and dots
  over the whole screen), then hides the item quietly (no toast; she removed it); there is no "done" section.
  Slide a row right to reveal a trash button (`SwipeRow` in `ui.js`). To-dos open a details window
  (due date, steps, notes; she removed priority and its labels); shopping
  items open nothing.
- יומן (`calendar.js`): title "יומן" like רשימות; one row with the view switch as two rounded
  calendar icons (week / month only; she dropped 3 days), "היום" and the arrows. No "+": tap an empty slot or a day to add.
  The hours window runs to the bottom of the screen (`fitCalendar`), the page itself does not
  scroll on that tab, and it opens an hour before now. Events are full color, 4px
  corners; the "now" line is black. Adding is always an event (no type tabs) and shows no toast.
- Event window: day, then "מ־ / עד" times, category chips, then "כל היום" and the repeat dropdown
  together, then notes. Text fields show only a black underline on focus.
- רעיונות: no subtitle; inner tabs עכשיו (ideas) and מתישהו (dreams & someday), as tiles. Plain cards:
  she tried illustrations and then line icons on each idea and removed both. Tapping opens nothing; deleting is in edit mode ("עריכה" / "סיום" at the top; a trash button on
  each tile, no wiggle).

Calendar categories (`js/model.js`): סידורים (lilac, the not-fun stuff: doctor, bank), ספורט
(mint), כיף (yellow: friends, family, weddings, shows), זמן לעצמי (blue), תזכורות (pink).
Optional. Old ones were merged (`OLD_CATEGORY`). Repeats: daily, weekly, monthly, yearly, and
yearly by the Hebrew date (memorial days / אזכרה), see `js/recur.js`. Deleting a repeating event
asks "רק הפעם" (adds to `skip`) or the whole series.

Removed on her request: every bottom message/toast (`toast()` is a no-op, so deleting has no
undo), the backup screen (a quiet 7-day local snapshot still runs), the Today
and Tasks tabs, every general "+", the event toast, the done section, list counts and subtitles. Limits she knows about: no notifications when the
app is closed (would need a server); data lives only on the phone.

## Data
IMPORTANT: her real lists live only in her phone's storage for the home-screen app. Updates must never
lose them: `migrate()` only adds and moves, never drops items. On iPhone, deleting the home-screen
icon deletes that storage, so never tell her to delete and re-add the app (e.g. for a new icon or
name) unless her data has been moved first.
localStorage `calm-week-v1`, `{ v: 2, items, events, prefs }` (shapes documented in `js/store.js`).
`migrate()` upgrades older data (v1 `tasks` with old list types) without losing anything.
Starter examples in `js/seed.js`. Local snapshots of the last 7 days in `calm-week-snapshots`.

## Recovery ("משהו חסר? לשחזר")
She lost items after updates (things hidden when the calendar tab was removed, ticked items with
no done section, deletions without undo). `js/recover.js` lists everything saved on the phone that
isn't showing: calendar events, ticked items, and items/events in the 7 daily copies
(`calm-week-snapshots`, run through `migrate()`); she brings back one or all. She asked to remove
its link from רשימות, so `openRecover()` isn't reachable now; wire it back to something if needed. Before removing a feature that holds
her data, make sure its items stay visible somewhere.

## The chameleon
Her own drawing (`assets/chameleon-original.svg`), turned into `js/mascot-art.js` (paths tagged by
role: line, skin, stripe, light, shade, white, pupil, glint) and drawn by `js/mascot.js`. Roles are
colored with CSS variables, so she fades between skins: green (default, brand-fit shades), teal,
lilac, peach, pink. She is alive: pupils glance around on their own and follow a finger on the
screen, she blinks and breathes (`Chameleon({ size, color, live: true })`). She's a small overlay in
the bottom corner; each tab gives her a color (lists green, ideas pink). Her behavior is in
`js/lizard.js`. Speech bubble (placed just above her head, measured on screen): only the item itself (no greeting or other words): when the app opens (or after 30+
minutes away) it shows one due to-do, else a fun to-do, else an idea; a tap changes her
color, hops, and brings the bubble up again. No bubble at night or when there's nothing to show. No "מה דעתך" lines, no bubble when ticking (she just hops and
flashes a color), and she doesn't sit in empty lists (all removed on request). Camouflage: she takes
the color of the list card behind her as the page scrolls, or of the list being typed in
(`skinFrom` makes a skin from any color; white/plain background → the tab's color).
23:00–06:00 she sleeps (eyes closed, "zZz", no bubble). To change the drawing, edit the original SVG and regenerate
`mascot-art.js` (the colors in the original map to roles; its white background square is dropped, and the white
fill inside the tail curl is cut out with a mask so the page shows through).

## Still to decide with her
Reminders on the phone: (B) a "remind me" that adds an alert to Apple's Calendar app (no setup), or
(C) real push notifications from Rotemly with the lizard (needs a small always-on service and a
personal account). She hasn't picked yet.

## Checks
No test suite. Check changes by serving the folder (`python3 -m http.server`) and clicking through
the tabs at iPhone size; `node --check js/*.js` catches syntax errors.
