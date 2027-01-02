# Pump Quest

A workout logger for the iPhone Home Screen. Free, works offline, and keeps workouts only on the phone.

- `index.html` is the app: its screens and the logging code. `style.css` is how it looks.
- `parts.js` is where extra features plug in, and explains how.
- `art.js` draws the icons, foes, textures and camp scene. All original.
- `game.js` holds the game rules: levels, bests, boss, quests, badges and loot, all worked out from the workout log. Check it with `node tests/game.test.js`.
- `hero.js` is the character who grows with your lifts: the growth rules and the drawing. Legs and butt grow only from leg exercises and deadlifts, sorted by `library.js`. `tests/hero.test.js` checks it.
- `library.js` lists 134 exercises in 11 muscle groups and works out which group any exercise belongs in. Saved workouts keep the five old muscle names; only your own exercises may store a `group`. Check it with `node tests/library.test.js`.
- `stats.js` does the sums for the Log tab's Progress screens; `charts.js` and `charts.css` draw them. Legs and core are saved as 'other' and told apart by `library.js`. `tests/charts.test.js` checks the sums and `tests/charts.app.test.js` the screens.
- `hero-look.js` lets you choose his skin, hair and face, and which loot he wears. `tests/look.test.js` checks it.
- `village.js` is the village, the resting-muscles map and the weekly news; `village-art.js` draws them and `village.css` styles them. Nothing is saved. Check with `tests/village.test.js`.
- `tales.js` and `tales.css`: the tavern tale after each workout, foes that return with a grudge or grumble when tapped, and things to poke at camp. Check it with `node tests/tales.test.js`.
- `extras.js` is the rest pond, campfire, forks in the road and trophy hall. `extras-data.js` has the words, `extras-art.js` the pictures, `extras.css` the look. Check with `tests/extras.test.js`.
- `rest.js` and `rest.css` are the rest timer. Check with `tests/rest.test.js`.
- `coach.js` keeps several saved workouts, builds a plan from a few answers and gives weight tips; `coach-data.js` holds its rules and exercise list. `tests/coach.test.js` checks every combination of answers and `tests/coach.app.test.js` the screens.
- `stage.js` and `stage.css` are The Stage, the second look, switched in Camp under App look. `stage-foe.js` draws its foes and `stage-icons.js` holds its icons. It replaces Camp and the workout screen; stylesheet rules restyle the rest and all start with `[data-look=stage]`. Check with `tests/stage.test.js`.
- `fonts/` has Jersey 15, free under the SIL Open Font License.
- `sw.js` keeps an offline copy. **Raise the number in `VERSION` whenever any app file changes**, or phones keep the old version.
- `manifest.json` and `icon.png` give it a name and icon on the Home Screen.
- `tests/app.test.js` checks the app in Chrome: `NODE_PATH=$(npm root -g) node tests/app.test.js` (needs Playwright).
- `tests/safety.test.js` (saved data, backups), `logging.test.js` (taps and sets), `polish.test.js` (corrections, reading, keyboard) and `offline.test.js` (updates, no signal) run the same way and share `kit.js`.

Workouts are never uploaded here. They live in the phone's storage, with a backup file you save yourself.
