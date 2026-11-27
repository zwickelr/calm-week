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
- Week view like Google Calendar's week with hours (07:00–24:00), short rows and small text.
  Blocks show no time and no emoji. Tapping an empty slot prefills the add bar with that day/time.
  Swipe or ‹ › to change week; header shows only the week range and "להשבוע".
- Free-time suggestion block ("✨ פנוי") and a weekly planning banner.
- Under the calendar: lists of tasks without a day (errands, sport, social, fixed, solo,
  markers, someday, ideas, buy), always open, no titles, each with its own add row.
  "+ ליומן" schedules an item; buy items get "קניתי ✓".
- Add bar always open at the bottom: text input with the add button in the same row, then
  three dropdowns in one row — type, day (only dates, chronological, no "today/tomorrow"),
  time (every 30 min, disabled without a day). Tapping outside clears without saving.
  Typed text is also parsed in Hebrew (`js/parse.js`) to guess type/day/time.
- Removed on her request: routines (שגרות), all section titles, the settings screen.
- Backup is automatic: local snapshots (7 days) plus a Drive appDataFolder copy once Google is connected.
- Past unfinished tasks quietly return to the lists; past appointments just end.

## Data
Stored only in the browser's localStorage (`calm-week-v1`). Starter examples come from `js/seed.js`.

## Not done yet
Google Calendar: needs a Google Cloud OAuth client ID (type "Web application", authorized
origin `https://zwickelr.github.io`) made with her **personal** Gmail, put in
`GOOGLE_CLIENT_ID` in `js/config.js`. The app then reads all her calendars and writes tasks to
a calendar named "שלי". Walk her through it step by step when she asks.

## Checks
`node tests/parse.test.mjs` runs the quick-add parser tests.
