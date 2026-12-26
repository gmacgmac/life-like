# Urban Dash

Use Node 26 from the repository’s .nvmrc. In eli run `npm ci` on a fresh checkout, then `npm run dev -- --host 127.0.0.1` and open the printed URL.

Pick one or two players, choose profiles and runners, then start. Player 1 (solo or right screen) uses Left/Right, Up to sprint, Down to skid and Space or Right Shift to jump. Player 2 (left screen) uses A/D, W to sprint, S to skid and F or Left Shift to jump. Escape pauses. Jump and steer to collect coins or skid under raised gates. Crashes slow you down and cost one heart unless shielded. The third unshielded hit ends only that runner’s race. Keep all money, including pickups.

Easy, Medium and Hard share the same courses. Extreme has harder ones, sneaky rivals and the golden champion: come first to win the crown and 500 coins, then keep upgrading to hold on to it.

Profiles save in local storage for this browser and origin. Keep the same host and port to see previous progress. Clearing site data removes saves.

Run `npm test` to simulate the races. Run `npm run build` for type checks and production output. Use `npm run preview` to serve that build.

See [game vision](docs/game-vision.md), [characters](docs/character-design.md), [art direction](docs/art-direction.md) and [architecture](docs/architecture.md).

The first hole is in the middle lane at 38 m on Level 1. Change lanes or jump when prompted. The Music and Effects switches are independent and saved for this browser on the menu and pause screen.
