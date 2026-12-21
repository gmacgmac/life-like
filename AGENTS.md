# Project instructions

This is the project's one root file: its rules, where each source of truth lives, what to read
first, and the docs map. Every agent tool loads it. If it is the only file your tool loads, read
every file in `.agent/rules/` at the start of a session.

**Code is the source of truth.** A doc that disagrees with the code is wrong: fix the doc, or
change the code with its test. If this file and a doc disagree on a **rule**, stop and ask.

## Where you are

- `game/`: the life game. A side-on 2D shopping and life game on a canvas, plain ES modules, no packages.
- `eli/`: Eli, a separate 3D game (Babylon.js, Svelte, Vite, TypeScript).
- `game-base.zip`: a clean starter copy of an early Eli, to begin a new game from (unzip, then `npm ci`).
- `story/`: Flip Book, a small standalone page.
- `cortex/`, `.agent/`, `.claude/`, `.kiro/`, `CLAUDE.md`, `kilo.json`: the Cortex kernel. Never hand-edit.
- `cortex-tasks/`: task files and the tracker.
- `temp/`: scratch files for one-off checks; never part of a test suite.

## Hard rules

- **The life game has no packages.** `game/` is plain ES modules served by `game/serve.mjs`: nothing to install.
- **Eli's packages are pinned and run no install scripts.** `eli/.npmrc` keeps `save-exact=true` and
  `ignore-scripts=true`; install with `npm ci`, never `npm install <pkg>@latest`.
- **The designer is a child.** Plan with them one short question at a time, in plain words, and
  ask "Shall I proceed?" before building. Their own words go in the decision's row.
- **Play-test in a new browser tab, never in the designer's own tab.** A test tab clears its save
  when it closes, so the designer's game is never touched.
- **Finished and tested → commit and push.** Each finished piece is committed on its own branch,
  pushed, and fast-forwarded into `main` without waiting to be asked.
- **No names of family members or children in docs, comments or commits.** Say "the designer" or
  "the parent".

## Before you do these, read this first

For work no file path names. Path-based reading lives in the docs map (`read-first`).

| If you are about to… | Read first |
|---|---|
| Plan a new feature for the life game | § The life game: steer towards depth; `game/docs/game-design-vision.md` § The goal (agreed, not built yet) |
| Record a decision the designer made | `game/docs/game-design-vision.md` § Decisions |

## Start, check and test

- Life game: `node game/serve.mjs` (port 4321; the `life` entry in `.claude/launch.json`), then open `/index.html`.
- Life game tests, from the repo root: `node --test 'game/tests/*.test.mjs'`.
- Eli, in `eli/`: `npm ci` once, then `npm run dev`; check with `npm run check`; test with `npm test`; build with `npm run build`.

## Words

Each word means one thing.

- **purse**: the money you carry in the life game (`g.purse`).
- **Tummy**: how full you are; it falls over the day (`g.hunger`, 0 to 100).
- **Awake bar**: how awake you are; sleep fills it (`g.energy`).
- **reputation**: how much people trust you (`g.reputation`).
- **stay**: a hotel booking of one to seven nights (`g.booking`, `game/src/engine/hotels.js`).
- **Loyds card**: the credit card; what you owe is `g.card.owed`.
- **decision**: a numbered row in the design doc's Decisions table (`D131`), with the designer's own words.
- **round**: one planned piece of work with the designer, from the first question to the push.

## Records

- Git history: what landed. The commit message is the record of a change.
- `cortex-tasks/`: plans and task files. Live while the work runs; once a task or set is
  completed it is history, true as of its date, and never rewritten.
- `cortex-tasks/TRACKER.md`: the project's open items, made from
  `cortex/templates/tracker-template.md` (switch: `tracker`).
- Decisions: the life game's decisions are the Decisions table in
  `game/docs/game-design-vision.md`, one numbered row each (switch: `decisions`).

## Switches

```yaml
system_mode: learning        # learning | production
auto_create_folders: true    # learning mode only (requires approval)
auto_create_categories: true # learning mode only (requires approval)
tracker: on                  # ask | on | off — open items go to the tracker
decisions: on                # ask | on | off — the owner's decisions go to the decisions log
```

`learning`: a new folder or category is proposed to the owner and waits for their yes; nobody
to ask → a tracker row. `production`: content that does not fit is refused
("Structural Mismatch") and raised the same way.

`tracker`, `decisions`: `ask` → the first time one is needed, ask the owner once and write
their answer here as `on` or `off`. `on` → use it; make the file from its template if it is
missing. `off` → never write one.

## Categories

Every task and every doc is tagged with one category; so is a commit made outside a task, when
its files match one. A file's category is the longest path match below. Its concern (the task folder) is the name before the first `-`; its subdomain is the
folder it sits in. Name a category for the durable domain, never today's implementation.

| Category | Scope | Paths |
|---|---|---|
| `game-engine` | Loop, input, renderer, collision, state | `game/src/engine/` |
| `game-content` | Shops, products, lists, prices, presets | `game/data/` |
| `game-art` | Code-drawn rig, part paths, palettes | `game/src/art/` |
| `game-ui` | Screens, HUD, list, till, receipt | `game/src/ui/` |
| `eli-engine` | Runtime, camera, input, physics and persistence | `eli/src/engine/`, `eli/src/persistence/` |
| `eli-gameplay` | Game rules, mechanics and interactions | `eli/src/gameplay/` |
| `eli-world` | Scenes, environments and level layout | `eli/src/world/` |
| `eli-characters` | Character behaviour, rigs and animation | `eli/src/characters/`, `eli/src/animation/`, `eli/assets/animations/` |
| `eli-art` | Models, textures and visual effects | `eli/src/effects/`, `eli/assets/models/`, `eli/assets/textures/` |
| `eli-content` | Game data and definitions | `eli/data/` |
| `eli-ui` | Interface, menus and player feedback | `eli/src/ui/` |
| `eli-audio` | Sound playback, music and effects | `eli/src/engine/audio/`, `eli/assets/audio/` |

## Handlers

The default for every category is the doc check and the doc audit (`cortex-docs`). Add a row
only to override it.

| Intent or category | Handler |
|---|---|

## Git worktrees

Used only when a task set gives a task its own worktree. Empty values mean the defaults of the
`cortex-task-exe` skill.

```yaml
git_worktrees:
  create_command:        # called with the worktree name and the start commit; prints the path
  remove_command:        # called with the worktree name
  per_task_resources:    # what parallel tasks must not share, e.g. a test port per task
```

## Docs

- Before you edit a doc, find its mode in the map below and obey `edit`.
- Before you change a file, read what `read-first` names for it.
- A new doc joins the map in the same change: under `files`, or under a rule that excludes it.
- A tracked doc cites code by path and symbol, never a line number (`cortex-docs`).
- If `check` names a command, run it before you commit. If it is empty, the project has no doc
  check yet: the `cortex-docs` skill covers offering one. Never build it unasked.
- Every task set closes with the doc audit, run by an agent that did not write the code
  (`cortex-docs`). A standalone task or a trivial change gets its smaller read.

```yaml
docs:
  # A doc is TRACKED (held to the code) when its kind is `current` or `status`.
  # `files` makes a doc current. A rule overrides `files`: the LAST matching rule decides, and a
  # key it leaves out takes its default (kind: current, edit: free).
  #   kind: current (describes the code now) · status (a live list of open items) · generated (a program writes it)
  #         · history (true as of its date: never checked or rewritten) · not-docs (not documentation of this code)
  #   edit: free · append-only (new lines at the end only) · protected (the owner's yes first)
  #         · upstream (owned elsewhere: report it, never edit)
  # A markdown file that matches neither `files` nor a rule is UNMAPPED: add it to `files` or give it a rule.
  # Files listed in cortex/manifest.txt are the Cortex kernel: never tracked, never edited. No rule needed.
  # Optional key `external`: other codebases' folders; a path a doc cites under one is never resolved.
  check:             # the project's doc check command, once built. Empty: none yet.
  known-problems:    # the path of the known-problems list, once the check is adopted. Empty: none.
  files: ["game/README.md", "game/docs/**/*.md", "eli/README.md", "eli/docs/**/*.md"]
  rules:
    # History: true as of its date
    - { path: "cortex-tasks/**", kind: history }
    # The list of open items, and the decisions log (each file is made on first use)
    - { path: "cortex-tasks/TRACKER.md", kind: status }
    - { path: "cortex-tasks/DECISIONS.jsonl", kind: history, edit: append-only }
    # Not documentation of this code
    - { path: "cortex/INBOX/**", kind: not-docs }
    # The owner's yes first
    - { path: "AGENTS.md", edit: protected }
  # Before changing a file that matches `path`, read each of `read` (a file, or a file § heading).
  read-first: []
```

## The life game (`game/`): steer towards depth

The game grows one idea at a time with a young designer. Their ideas lead; this is a gentle
compass for the agent working with them, not a rule to overrule them with.

**The question behind every round: where is the challenge, and why is it fun?** A place or a
button is not yet gameplay. Gameplay is a choice that matters: something to want, something in
the way, and a reason to come back tomorrow.

- **About one round in three should deepen, not widen.** Make something already in the game
  richer, harder or more rewarding rather than adding a new place or app. Keep a rough count;
  when several new things in a row have landed, suggest a depth round.
- **Depth looks like:** a goal to save up for or a collection to finish; a trade-off (cheap and
  slow, or dear and fast); something that can go wrong and be put right; a skill that gets
  better with practice; people who remember what you did; a reward that changes how you play.
- **When planning a new feature, ask one depth question** before building: what is the player
  trying to do here, what makes it hard, and what do they get for doing it well?
- **Suggest, don't steer hard.** Offer the depth idea as a choice next to the designer's own;
  if they pick theirs, build theirs well.
- **Depth also means fewer bugs.** Every new thing adds places for bugs to hide; polishing what
  exists makes the game feel finished.
- **The goal is already agreed, and not built yet**: moving up from the caravan to your own home,
  promotions, and story missions (`game/docs/game-design-vision.md` § The goal). It is the first
  place to look for depth.
