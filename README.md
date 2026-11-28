# Gobble Dash — The Great Thanksgiving Escape

![make.fun turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)
![rank](https://make.fun/badge/turkey-run-game-01/syuaibcvk/turkey-run-game-01/rank.svg)
![reward](https://make.fun/badge/turkey-run-game-01/syuaibcvk/turkey-run-game-01/reward.svg)

A turkey escape game for the [make.fun](https://make.fun) turkey-run-game-01 bounty.
You are the turkey. Dinner is at six. Run!

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

- **WASD / Arrow keys** — run · **Shift** — sprint
- **Click / Space** — dash toward the mouse
- **P / Esc** — pause · **R** — restart · **M** — mute

Grab 3 corn in each stage to unlock the exit, hide in hay so the farmer loses
your trail, dodge his carving knives and the kitchen ovens, and escape through
the farmyard, the barn and the kitchen. Golden feathers and close-shave dashes
raise your score — run again and beat it.

## Layout

- `game/` — the game itself: static files, no build step, no network requests
- `game/src/` — one file per job: input, world, turkey, farmer, hazards,
  rendering, HUD, audio, screenshot staging and the main loop
- `screenshots/` — renders of the game (title, farmyard, kitchen, escaped)
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
