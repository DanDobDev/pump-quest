# Pump Quest

A workout logger for the iPhone Home Screen. Free, works offline, and keeps workouts only on the phone.

- `index.html` is the app: its screens and the logging code. `style.css` is how it looks.
- `parts.js` is where extra features plug in, and explains how.
- `art.js` draws the icons, foes, textures and camp scene. All original.
- `game.js` holds the game rules: levels, bests, boss, quests, badges and loot, all worked out from the workout log. Check it with `node tests/game.test.js`.
- `hero.js` is the character who grows with your lifts: the growth rules and the drawing. `tests/hero.test.js` checks it.
- `extras.js` is the rest pond, campfire, forks in the road and trophy hall. `extras-data.js` has the words, `extras-art.js` the pictures, `extras.css` the look. Check with `tests/extras.test.js`.
- `rest.js` and `rest.css` are the rest timer. Check with `tests/rest.test.js`.
- `fonts/` has Jersey 15, free under the SIL Open Font License.
- `sw.js` keeps an offline copy. **Raise the number in `VERSION` whenever any app file changes**, or phones keep the old version.
- `manifest.json` and `icon.png` give it a name and icon on the Home Screen.
- `tests/app.test.js` checks the app in Chrome: `NODE_PATH=$(npm root -g) node tests/app.test.js` (needs Playwright).
- `tests/safety.test.js` (saved data, backups), `logging.test.js` (taps and sets), `polish.test.js` (corrections, reading, keyboard) and `offline.test.js` (updates, no signal) run the same way and share `kit.js`.

Workouts are never uploaded here. They live in the phone's storage, with a backup file you save yourself.
