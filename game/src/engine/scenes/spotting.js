// Looking out of the window on a ride, the spotting book, and the fox cub it wins (D153).
// Installed by game.js; the rides, the phone and home reach it through core. The rules are in
// engine/spotting.js and engine/fox.js.

import { SIGHTINGS, sightingOf } from '../../../data/sightings.js';
import { newLookout, lookOut, passing, bookFull } from '../spotting.js';
import { newFox, stepFox, strokeFox, nearFox } from '../fox.js';
import { RIDE_SECS } from '../travel.js';
import { roomWidth } from '../homes.js';
import { seasonOn } from '../seasons.js';
import { beep } from '../audio.js';
import { drawLookout, drawFoxWon } from '../../ui/spotting.js';

const chime = (notes, gap = 90) => notes.forEach((freq, k) => setTimeout(() => beep({ freq, length: 0.2, type: 'sine', gain: 0.045 }), k * gap));
// How long before Enter is listened to, so a press meant for the ride does not skip the moment.
const MOMENT = 2.4;

export function installSpottingScene(core) {
  const { g, ctx, input, VIEW } = core;
  const found = () => g.sightings ?? [];

  // Every ride looks out for something from the moment it sets off.
  function startLookout(ride) {
    g.lookout = newLookout(ride, RIDE_SECS[ride], { day: g.day, time: g.time, found: found(), random: Math.random });
  }
  function lookOutside(dt) {
    if (!g.lookout) return;
    const out = lookOut(g.lookout, dt, input.tapped('Space'), found());
    Object.assign(g, { lookout: out.lookout, sightings: out.found });
    if (out.event === 'new') { chime([660, 880, 1100]); if (bookFull(out.found)) g.lookout.won = true; }
    else if (out.event === 'again') chime([740, 880]);
    else if (out.event === 'nothing') beep({ freq: 300, length: 0.06, type: 'sine', gain: 0.02 });
  }
  const spot = () => { const p = passing(g.lookout); return p === null ? null : { id: g.lookout.id, p }; };
  const drawLooking = (hint) => { if (g.lookout) drawLookout(ctx, VIEW, { lookout: g.lookout, id: g.lookout.id, name: sightingOf(g.lookout.id)?.name, count: found().length, most: SIGHTINGS.length, hint }); };

  // Called once a ride has put you where you were going: the last thing in the book has its moment.
  function endLookout() {
    const won = g.lookout?.won;
    g.lookout = null;
    if (!won) return;
    g.foxWon = { at: g.clock, back: g.state };
    g.toast = null;
    g.state = 'foxwon';
    chime([523, 659, 784, 1047, 1319], 130);
  }
  function updateFoxWon() {
    if (g.clock - g.foxWon.at < MOMENT || !(input.tapped('Enter') || input.tapped('Space'))) return;
    g.state = g.foxWon.back;
    g.foxWon = null;
  }

  const spottingView = () => ({ things: SIGHTINGS.map((item) => ({ item, seen: found().includes(item.id) })), index: g.phone.index, count: found().length, full: bookFull(found()) });
  // The book on the phone: the arrows move about it.
  function spottingApp(ph) {
    const n = SIGHTINGS.length, step = (input.tapped('ArrowRight') ? 1 : 0) - (input.tapped('ArrowLeft') ? 1 : 0) + (input.tapped('ArrowDown') ? 3 : 0) - (input.tapped('ArrowUp') ? 3 : 0);
    ph.index = (ph.index + step + n) % n;
  }

  // The fox cub at home, wherever home is. `moving` is false while you are asleep or in a menu, when
  // it carries on but cannot be stroked.
  function updateFox(dt, free) {
    if (!bookFull(found())) { g.fox = null; return; }
    g.fox = stepFox(g.fox ?? newFox(), dt, { x: g.player.x, width: roomWidth(g.home), time: g.time, random: Math.random });
    if (!free || !input.tapped('KeyS') || !nearFox(g.fox, g.player.x)) return;
    g.fox = strokeFox({ ...g.fox, facing: Math.sign(g.player.x - g.fox.x) || 1 });
    g.player.facing = Math.sign(g.fox.x - g.player.x) || 1;
    chime([520, 620], 110);
  }
  const foxWords = () => (nearFox(g.fox, g.player.x) ? 'S to stroke your fox' : null);

  Object.assign(core, { startLookout, lookOutside, endLookout, spot, drawLooking, spottingView, spottingApp, updateFox, foxWords });
  return {
    update: { foxwon: updateFoxWon },
    draw: { foxwon: () => drawFoxWon(ctx, VIEW, { t: g.clock - g.foxWon.at, look: core.myLook(), season: seasonOn(g.day) }) },
    click: {},
  };
}
