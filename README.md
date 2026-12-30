# Pump Quest

A workout logger for the iPhone Home Screen. Free, works offline, and keeps workouts only on the phone.

- `index.html` is the whole app: screens, styles and code.
- `sw.js` keeps an offline copy. **Raise the number in `VERSION` whenever any app file changes**, or phones keep the old version.
- `manifest.json` and `icon.png` give it a name and icon on the Home Screen.
- `tests/app.test.js` checks the app in Chrome: `NODE_PATH=$(npm root -g) node tests/app.test.js` (needs Playwright).

Workouts are never uploaded here. They live in the phone's storage, with a backup file you save yourself.
