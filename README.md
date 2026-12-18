# Ember Sigils

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/suoyawangluo/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/suoyawangluo/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A duelling card game against the Ash Warden. It always telegraphs its next
move — strike, guard, curse or mend — so every hand is a decision: shield the
heavy strike, poison through its guard, or race it with a combo.

- **Four suits, told by colour and glyph:** 🔥 Ember (damage), 🌊 Tide
  (shield, draw, heal), 🌿 Thorn (poison, weaken), ⭐ Star (energy, tempo).
- **Combos:** two cards of one suit in a turn trigger **Resonance** (+3),
  three of a suit **Grand Resonance** (+6, draw), three different suits
  **Prism** (+1 ember, heal 2).
- **3 ember a turn**, hand persists and draws 2 a round, shield fades by half
  each round — turtling loses, and the Warden hits harder every round.
- Title screen, live table with both hands and life totals, victory and
  defeat screens with score. Mouse or keys `1–5`, `E` end turn, `R` restart,
  `M` sound. Synthesised WebAudio effects, no assets, no network.

## Play

Serve `game/` with any static server and open `index.html`:

```sh
python3 -m http.server --directory game
# http://localhost:8000
```

## Layout

- `game/index.html`, `game/styles.css` — the felt table and gilded cards
- `game/src/cards.js` — suits and the 16-card library
- `game/src/state.js` — pure duel rules (combos, poison, shield, turns)
- `game/src/ai.js` — the Warden's readable, reactive intent
- `game/src/render.js` — draws the table from state
- `game/src/audio.js` — WebAudio synth effects
- `game/src/main.js` — input, overlays, deterministic `?shot=` scenes
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via the vendored make.fun library

Screenshots in `screenshots/` are real renders of the game in headless
Chromium (`?shot=table|title|win|lose`, see `shots.json`).
