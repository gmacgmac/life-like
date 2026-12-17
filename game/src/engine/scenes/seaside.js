// The seaside (D124): walk along the promenade, buy an ice cream, look at the pier, and catch
// the train back. Installed by game.js, which owns the shared state and the frame loop.

import { buyIceCream, ICE_CREAM, RIDES, STREET_NAMES, OFF_THE_BUS } from '../travel.js';
import { money } from '../catalogue.js';
import { isNight, darkness } from '../daytime.js';
import { beep } from '../audio.js';
import { drawSeaside, SEASIDE } from '../../art/seaside.js';
import { drawNight } from '../../art/night.js';
import { drawStreetHud } from '../../ui/screens.js';
import { tummy } from '../../ui/home.js';
import { drawWalker, drawSeated } from '../../ui/travel.js';

const NEAR = 80;
const near = (x, spot) => Math.abs(x - spot) < NEAR;
const ON_THE_PIER = [SEASIDE.pierX - 20, SEASIDE.pierX + 100];

export function installSeasideScene(core) {
  const { g, ctx, input, VIEW, say, newPlayer, clamp, carriedLetters } = core;

  function arriveSeaside() {
    g.player = { ...newPlayer(), x: SEASIDE.stationX + OFF_THE_BUS };
    g.state = 'seaside';
    say('Welcome to the seaside! \u{1F3D6}️', 2.5);
  }

  // The van goes home for the night, like the shops.
  const vanOpen = () => !isNight(g.time);

  function iceCream() {
    if (!vanOpen()) { say('The ice cream van has gone home for the night.', 3); return; }
    const out = buyIceCream(g);
    if (!out) { say(`An ice cream is ${money(ICE_CREAM)}. You have ${money(g.purse)}.`, 3); return; }
    Object.assign(g, out);
    beep({ freq: 880, length: 0.12, type: 'sine', gain: 0.04 });
    say('\u{1F366} Yum! A quarter of your tummy filled.', 2.5);
  }

  function updateSeaside(dt) {
    core.walk(dt, 40, SEASIDE.width - 40);
    const x = g.player.x;
    if (input.tapped('Enter')) {
      if (near(x, SEASIDE.stationX)) core.waitFor('train', 'high', 'sea');
      else if (near(x, SEASIDE.vanX)) iceCream();
      else if (near(x, SEASIDE.footpathX)) core.walkHome('sea');
      else if (x > ON_THE_PIER[0] && x < ON_THE_PIER[1]) say('You look out along the pier at the sea. Lovely!', 2.5);
    }
    g.camera = clamp(x - VIEW.width / 2, 0, SEASIDE.width - VIEW.width);
    g.view.camera = g.camera;
  }

  function prompt() {
    const x = g.player.x;
    if (near(x, SEASIDE.stationX)) {
      return `Station: press Enter to wait for the train to ${STREET_NAMES.high} (${money(RIDES.train.fare)})`;
    }
    if (near(x, SEASIDE.vanX)) {
      return vanOpen() ? `Ice cream van: press Enter for an ice cream (${money(ICE_CREAM)})` : 'The ice cream van is closed for the night';
    }
    if (x > ON_THE_PIER[0] && x < ON_THE_PIER[1]) return 'The pier! Press Enter to look out to sea';
    if (near(x, SEASIDE.footpathX)) return 'Footpath: press Enter to walk home (free, but it takes ages)';
    return null;
  }

  function drawSeasideScene() {
    const view = g.view;
    drawSeaside(ctx, view, g.clock, { vanOpen: vanOpen() });
    const px = g.player.x - view.camera;
    if (g.state === 'bus' && g.bus?.waiting) drawSeated(ctx, g.character.look, px, SEASIDE.groundY, g.player.breath);
    else drawWalker(ctx, g.character.look, g.player, g.stock, px, SEASIDE.groundY);
    drawNight(ctx, view, darkness(g.time));
    drawStreetHud(ctx, {
      stock: g.stock, purse: g.purse, reputation: g.reputation, view,
      prompt: g.state === 'seaside' ? prompt() : null, letters: carriedLetters().length,
    });
    tummy(ctx, 16, carriedLetters().length ? 162 : 128, g.hunger, g.day, g.energy, g.time);
  }

  Object.assign(core, { arriveSeaside, drawSeasideScene, seasideStationX: () => SEASIDE.stationX });

  return {
    update: { seaside: updateSeaside },
    draw: { seaside: drawSeasideScene },
    click: {},
  };
}
