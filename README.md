# The Last Light of Marrow Bay

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Leoyen1/makefun-point-click-game/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Leoyen1/makefun-point-click-game/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click tale in one painted room: the Marrow Bay light went out at dusk, and Keeper Mara Venn will not say why. Search her study, open what is locked, and bring her the page she tore from the chart — so the light can come home.

## Play

```sh
node serve.ts --port 8902
# open http://localhost:8902/
```

Click to walk, click a hotspot to use it, click an inventory object then a hotspot to use the object there. Mara remembers everything you do — her lines change as the puzzle moves.

## The story in one chain

Find the brass key in Mara's coat → open the locked desk drawer → take the torn map page → return it to Mara → she tells you where the light went.

## Layout

- `game/` — the game itself, plain static files, no network requests
  - `game/src/config.js` — scene constants and the story's dialogue
  - `game/src/random.js` — seeded RNG for the scene's details
  - `game/src/world.js` — story flags, inventory, and the puzzle chain
  - `game/src/input.js` — mouse and keyboard: walk, use, select
  - `game/src/render.js` — the painted study, drawn on canvas
  - `game/src/ui.js` — dialogue line, objectives, inventory strip
  - `game/src/audio.js` — WebAudio synth effects, no audio files
  - `game/src/shots.js` — staged screenshot scenes (`?shot=…&seed=1`)
  - `game/src/main.js` — loop and game states
- `main.ts` — the hand-in program (Node 22 stdlib only)
- `screenshots/` — four staged renders of the game itself

## License

MIT — see [LICENSE](LICENSE).
