# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/cj473565/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/cj473565/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run: a turkey runs from the farmer the day before Thanksgiving, jumping fences, hay bales and the glowing oven, dodging the carving knives the farmer throws, and grabbing corn for points — 1000 metres to freedom, three stumbles to the dinner table.

## How to play

- **Space, Up, W or click** to jump. **P** pauses.
- Jump the fences, hay bales and the oven; corn arcs over the obstacles reward the jump.
- The farmer chases from behind and throws carving knives — jump those too.
- Three stumbles and the farmer catches you. Reach 1000 m and you escape Thanksgiving dinner.
- Score is distance plus corn; your best score is kept in the browser.

## How it works

The game is plain static files under `game/` (an HTML page and ES modules, no library, no network request) that any static server can host. `main.ts` (Node 22, standard library only) hands it in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. The screenshots are real renders of the game's own code, staged with `?shot=start|play|end&seed=1`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=t7rcrdnd&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
