// Driving your own car (D141): the Car app on the phone picks where to go, then you drive
// there on a road seen from above. Installed by game.js, which owns the shared state.

import { makeRoute, startDrive, driveStep, stopName, CAR_STOPS, FINE } from '../driving.js';
import { rng } from '../list.js';
import { beep } from '../audio.js';
import { money } from '../catalogue.js';
import { drawDrive } from '../../ui/drive.js';

export function installDriveScene(core) {
  const { g, ctx, input, VIEW, say, round2 } = core;

  // A fine comes out of your purse; what the purse cannot cover goes on your Loyds card. It
  // arrives as a message on your phone, and the Car app keeps the list.
  function fine(reason) {
    const fromPurse = Math.min(g.purse, FINE);
    g.purse = round2(g.purse - fromPurse);
    if (fromPurse < FINE) g.card = { ...(g.card ?? { owed: 0 }), owed: round2((g.card?.owed ?? 0) + FINE - fromPurse) };
    g.fines = [...(g.fines ?? []), { day: g.day, reason }].slice(-20);
    say(`📱 New message: a ${money(FINE)} fine for ${reason}.`, 3.5);
    beep({ freq: 200, length: 0.2, type: 'square', gain: 0.04 });
  }

  function startDriving(from, to, back, stops) {
    const random = rng(Date.now());
    g.drive = { ...startDrive(makeRoute(from, to, random, stops)), back, random, arrivedT: 0 };
    g.state = 'drive';
  }

  // Where the car comes out: the same spots as the bus, the train and the Uber.
  function arriveAt(id) {
    if (id === 'street') core.arriveStreet(null);
    else if (id === 'high') core.arriveOn('high', 'bus');
    else if (id === 'sea') core.arrivePlace('seaside', 'train');
    else if (id === 'airport') core.arrivePlace('airport', 'uber');
    else core.goHomeOutside();
  }

  function updateDrive(dt) {
    const d = g.drive;
    if (d.done) {
      d.arrivedT += dt;
      if (d.arrivedT < 1.2 && !input.tapped('Enter')) return;
      const { done, route } = d;
      g.drive = null;
      arriveAt(done);
      if (done !== route.to) say(`Oops! Wrong lane: you've ended up at ${stopName(done).toLowerCase()}, not ${stopName(route.to).toLowerCase()}.`, 4);
      return;
    }
    if (input.tapped('Escape')) { g.state = d.back; g.drive = null; say('You parked and got out.', 2); return; }
    const controls = { left: input.down('ArrowLeft'), right: input.down('ArrowRight'), up: input.down('ArrowUp'), down: input.down('ArrowDown') };
    const out = driveStep(d, controls, Math.min(dt, 0.05), d.random);
    g.drive = { ...out.drive, back: d.back, random: d.random, arrivedT: 0 };
    out.fines.forEach(fine);
  }

  Object.assign(core, { startDriving });

  return {
    update: { drive: updateDrive },
    draw: { drive: () => drawDrive(ctx, { drive: g.drive, view: VIEW, t: g.clock, purse: g.purse }) },
  };
}

export { CAR_STOPS };
