// The river boat (D132): at its dock on the High Street or at the seaside, choose a calm ride
// or a race (the fare is the same), then row down the river to the sea or back up it to the
// High Street. ← → in turn paddle; ↑ ↓ steer round the ducks, rocks and logs. Beat the other
// boat in a race and the fare comes back. Installed by game.js; the High Street and the seaside
// send you here through core.openDock.

import { RIVER, riverRide, riverStep, pay } from '../travel.js';
import { rng } from '../list.js';
import { money } from '../catalogue.js';
import { beep } from '../audio.js';
import { seasonOn, showerAt } from '../seasons.js';
import { drawListMenu } from '../../ui/travel.js';
import { drawRiverRide } from '../../ui/boats.js';

const CHOICES = [
  { mode: 'calm', icon: '🌊', name: 'Calm ride', note: 'Just you and the river' },
  { mode: 'race', icon: '🏁', name: 'Race', note: 'Beat the other boat and get your money back!' },
];
const WHERE = { sea: 'the seaside', high: 'the High Street' };

export function installRiverScene(core) {
  const { g, ctx, input, VIEW, say, round2 } = core;

  // `from` is the dock you are at: 'high' or 'sea'.
  function openDock(from) {
    g.dock = { back: g.state, from, index: 0 };
    g.state = 'dock';
  }

  function updateDock() {
    const d = g.dock;
    if (input.tapped('Escape') || input.tapped('Backspace')) { g.state = d.back; g.dock = null; return; }
    if (input.tapped('ArrowUp') || input.tapped('ArrowDown')) d.index = 1 - d.index;
    if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const left = pay(g.purse, RIVER.fare);
    if (left === null) { say(`The boat is ${money(RIVER.fare)}. You have ${money(g.purse)}.`, 3); return; }
    g.purse = left;
    g.river = { ...riverRide(d.from, CHOICES[d.index].mode, rng(Date.now() & 0xffff)), back: d.back };
    g.dock = null;
    core.startLookout('river');
    g.state = 'river';
    beep({ freq: 660, length: 0.15, type: 'sine', gain: 0.04 });
  }

  function updateRiver(dt) {
    const r = g.river;
    const side = input.tapped('ArrowLeft') ? 'left' : input.tapped('ArrowRight') ? 'right' : null;
    const stroke = !!side && side !== r.last;
    const steer = (input.down('ArrowDown') ? 1 : 0) - (input.down('ArrowUp') ? 1 : 0);
    g.river = { ...riverStep(r, dt, { stroke, steer }), last: stroke ? side : r.last };
    core.lookOutside(dt);
    if (g.river.hit === 'duck') beep({ freq: 520, length: 0.12, type: 'square', gain: 0.04 });
    else if (g.river.hit) beep({ freq: 140, length: 0.2, type: 'triangle', gain: 0.06 });
    if (!g.river.done) return;
    const { won, mode, to } = g.river;
    g.river = null;
    if (to === 'sea') core.arrivePlace('seaside', 'river');
    else core.arriveOn('high', 'river');
    if (won) {
      g.purse = round2(g.purse + RIVER.fare);
      say(`🏆 You won the race! Here's your ${money(RIVER.fare)} back.`, 3.5);
    } else if (mode === 'race') {
      say(`The other boat got there first. Paddle faster next time! You're at ${WHERE[to]}.`, 3.5);
    } else {
      say(`You rowed all the way to ${WHERE[to]}! ⛵`, 3);
    }
    core.endLookout();
  }

  // The dock's menu is drawn over wherever the dock is.
  function drawDock() {
    if (g.dock.back === 'street') core.drawStreetScene();
    else core.drawPlace();
    const to = g.dock.from === 'high' ? 'sea' : 'high';
    drawListMenu(ctx, VIEW, {
      title: '⛵ The river boat',
      subtitle: `To ${WHERE[to]}  ·  ${money(RIVER.fare)}`,
      index: g.dock.index,
      rows: CHOICES.map((c) => ({ icon: c.icon, name: c.name, note: c.note, right: money(RIVER.fare) })),
      keys: '↑ ↓ choose  ·  Enter to set off  ·  Esc back',
    });
  }

  Object.assign(core, { openDock });

  return {
    update: { dock: updateDock, river: updateRiver },
    draw: {
      dock: drawDock,
      river: () => {
        drawRiverRide(ctx, { view: VIEW, t: g.clock, look: core.myLook(), ride: g.river, spot: core.spot(), air: { season: seasonOn(g.day), time: g.time, shower: showerAt(g.day, g.time) } });
        core.drawLooking();
      },
    },
    click: {},
  };
}
