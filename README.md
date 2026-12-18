# Planner dashboard

A personal planner dashboard: a daily agenda, a weekly task board, a month calendar,
a weekly meal plan with a grocery list sorted by aisle, a habit and water tracker,
a fitness log with sets, reps and weight (in lb or kg) and personal bests, a notebook with color-coded categories, a money page with bill reminders and savings goals,
Goals boards for photos and screenshots with captions, and a scrapbook-style Vision board:
pages where you place photos, words, stickers, washi tape and notes anywhere, then move, resize and turn them.
Each buyer gets their own copy, and everything they type is saved in their own browser.
Photos are saved in the browser's photo storage (IndexedDB), because normal saving is too small for pictures.
There are no accounts and no servers to manage.

## What each file does

| File | What it is |
| --- | --- |
| `index.html` | The skeleton: the menu, the page area, the edit pop-up |
| `styles.css` | The look: colors, fonts, spacing, rounded cards. Colors are at the top. |
| `app.js` | The behavior: adding tasks, ticking them off, the calendar, saving |

## Changing the product name

Open `app.js` and change the line `const BRAND = 'Planner';` near the top.
The logo, the browser tab and backup file names all update.

## How to open it

Double-click `index.html` and it opens in your web browser. That's it.

## Roadmap

- [x] Step 1: Foundation, Today, Tasks (week board), Calendar
- [x] Step 2: Meals and groceries
- [x] Step 3: Habits, self-care and fitness
- [x] Step 4: Notes and money
- [x] Extra: Goals (photo boards with captions)
- [x] Extra: Vision board (scrapbook pages with photos, text, stickers, washi tape, notes and backgrounds)
- [x] Step 5: Settings (name, light or dark, accent color, week start, hide sections), backup and restore with reminders
- [ ] Step 6: Put it online
- [ ] Step 7: Set up selling
