# Mothlight — Wren and the Last Lamp

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/624436838/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/624436838/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the make.fun bounty
**“Make the best point and click game”**
([bounty page](https://make.fun/bounty/best-point-and-click-game-20261206-2000)).
One HTML page, no install, no network: serve `game/` and open `index.html` in
desktop Chrome.

## The story

A storm is driving the ship *Marigold* onto the rocks, and the great lamp of the
Mothlight lighthouse is dark. You are **Wren**, the keeper's apprentice. Find oil,
find a spark — and light the lamp before the ship reaches the rocks.

## How to play

1. **Click** anything in the room: Wren walks over and uses it.
2. Take the **brass oil can** from the shelf, and the **box of matches** from the desk.
3. Click the **great lamp** to pour in the oil, then click it again to strike a match.
4. Talk to **Brine the cat** — he remembers what you have already done, and his
   hints change with your progress. The **storm window** shows the ship getting closer.

- Hovering a hotspot shows what it is and what clicking will do; usable things
  carry a dashed golden outline.
- Click an object in your pack to hold it, then click where to use it (matches on
  the cat, for example, get exactly the answer they deserve).
- **H** asks Brine for a hint, **M** mutes the sound, clicking a typing dialogue
  line finishes it at once. The lamp's beam sweeps the sea once it burns, and the
  win screen records your time and clicks. Click to play again.

## The game

- One painted room, drawn entirely in code on a canvas: storm sea and the
  *Marigold* through the arched window, the brass lamp, the shelf, the desk, the
  iron stove, the old keeper's portrait, and Brine the cat, who blinks and swishes
  his tail while you think.
- Synthesised sound only (WebAudio, no audio files): footsteps, pickups, the pour,
  the match strike, the lamp catching, Brine's meow, a win arpeggio, and soft rain.
- A small complete puzzle chain with a clear goal and a win state, reachable in a
  few minutes, plus wrong-use answers that stay in character.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: one canvas, one module script, nothing else to load |
| `game/src/config.js` | Tuning numbers, palette, hotspot layout, item names |
| `game/src/random.js` | The seeded generator behind the storm |
| `game/src/dialogue.js` | Every line, and the cat's memory of what you did |
| `game/src/world.js` | The rules: walking, hotspots, inventory, the puzzle chain, the win |
| `game/src/render.js` | Everything the eye sees, painted in 2D |
| `game/src/input.js` | Mouse hover and clicks, keyboard |
| `game/src/sound.js` | Every sound, synthesised with WebAudio |
| `game/src/shots.js` | The four screenshot scenes (`?shot=lit\|start\|play\|won`) |
| `game/src/main.js` | Boot and the one game loop |
| `main.ts` | Hands the game in: copies `game/` and `screenshots/`, writes `dossier.json` |
| `serve.ts` | Serves `game/` locally on http://localhost:8080 |
| `shots.json` | The four screenshots and the `?shot=` scene behind each |

## Run it

```sh
node serve.ts            # then open http://localhost:8080
# or open game/index.html directly in desktop Chrome
```

Screenshots are staged scenes of the real game (`?shot=` with `&seed=1`), taken in
a headless browser by `tools/shoot.mjs` in the work directory (not part of the repo).
`main.ts` is the hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=b0yva5b9&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
