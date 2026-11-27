# Rotemly (repo: calm-week) — notes for Claude

A personal task manager for one person (the owner), named "Rotemly". Live at https://zwickelr.github.io/calm-week/,
used as a home-screen web app on her iPhone. She is not a developer: explain simply, make the
changes yourself, and say in short what you plan before changing things. She writes in Hebrew
and English; reply in the language she uses.

## Hard rules
- Nothing related to her workplace: no work accounts, registries, links, tools or names.
- Plain HTML/CSS/ES modules. No npm, no build step, no frameworks.
- Hebrew UI, right to left (the week grid itself is `dir=ltr`, Sunday on the left, like Google Calendar).
- Calm and not intimidating. It should gently push her to do more, never guilt her.
- Pushing to `main` deploys to GitHub Pages. `sw.js` is network-first, so the phone gets
  updates on the next open; the cache only keeps it working offline.

## Design
"Rudy" fintech reference: white background, bold black Heebo type, flat yellow (#fff35c),
lilac (#d6c8fb) and mint (#8ef0c6) cards, black pill buttons. Not the typical AI/Claude look.
Colors live as variables at the top of `css/app.css`.

## What's in the app (and decisions she made)
- Week view like Google Calendar's week (Sunday left), short rows and small text, in a short
  window (~38% of the screen) that scrolls through the whole day (00–24) and opens an hour before now.
  Blocks show no time and no emoji. Swipe or ‹ › to change week; header shows only the week range and "להשבוע".
- The calendar is her Google Calendar, both ways (`js/gcal.js`, `js/events.js`): it shows every
  visible Google calendar, and adding, editing or deleting in the app does it in Google (new
  events go to her main calendar). Until Google is connected (or offline) new events wait in
  `state.events` on the phone and are sent on the next connect. Read-only calendars can't be edited.
- Tapping an empty slot or a day opens the event window (`js/eventEditor.js`): name, day,
  times or "כל היום", and a color.
- Colors are Google's 11 event colors (`js/colors.js`), so they match in both places.
  `COLOR_MEANING` holds what each color means for her (still to decide together).
- Under the calendar: lists (errands, sport, social, fixed, solo, markers, someday, ideas, buy),
  each with its own add row. Lists are only lists: they never go on the calendar. "✓" ticks off
  ("קניתי ✓" for buy). Which lists she needs is still to decide together.
- Removed on her request: the bottom add bar, the "✨ פנוי" free-time suggestion, the weekly
  planning banner, "+ ליומן", routines (שגרות), the settings screen.
- Backup is automatic: local snapshots (7 days) plus a Drive appDataFolder copy once Google is connected.

## Data
Stored only in the browser's localStorage (`calm-week-v1`): `tasks` (the lists) and `events`
(calendar events not yet in Google). Starter examples come from `js/seed.js`.

## Not done yet
Google Calendar: needs a Google Cloud OAuth client ID (type "Web application", authorized
origin `https://zwickelr.github.io`) made with her **personal** Gmail, put in
`GOOGLE_CLIENT_ID` in `js/config.js`. Walk her through it step by step when she asks.

## Checks
`node tests/parse.test.mjs` runs the quick-add parser tests.
