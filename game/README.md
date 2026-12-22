# The Game

A side-on 2D shopping and life game. Full design record:
[game design vision](docs/game-design-vision.md).

## Run it

```bash
node game/serve.mjs
```

Then open the address it prints and go to `/index.html`. A static server is required because the game uses ES
modules, which browsers refuse to load from `file://`.

## Test it

```bash
node --test game/tests/*.test.mjs
```

The shopping logic — product identity, pricing, list generation, and what the till decides —
is pure and covered, and so are the office rules: the interview, the calculator, change, pay
and losing the job. The drawing is not; it is checked by looking at it.

## Layout

| Path | Holds |
|---|---|
| `game/src/art/` | Code-drawn art: palette, clothes and hair (`parts.js`), how people stand and walk (`pose.js`), their faces (`face.js`) and the person painter (`character.js`) |
| `game/src/engine/` | The rules: world, crowd, pricing, trading, jobs, post, home, saving |
| `game/src/engine/game.js` | The entry point: shared state, frame loop, saving; picks which scene runs |
| `game/src/engine/scenes/` | One module per place: `shop`, `street`, `work` (office and till job), `post`, `home` (park, caravan, phone, taxi). Each returns its `update`, `draw` and `click` per game state |
| `game/src/ui/` | Screens, HUD, shopping list, till, receipt |
| `game/data/` | Shops, products, shopping lists, prices, character presets |
| `game/tests/` | Tests for the shopping logic |

`index.html` is the game. `roster.html` shows the ten characters. `rig.html` draws every
character across the walk cycle, both reaches and every mood — use it when changing the character rig,
because limbs detaching is invisible at game size.

There are no image files. All art is SVG path data drawn to a canvas through `Path2D`, so
every visual is editable text and the whole game is a few kilobytes.
