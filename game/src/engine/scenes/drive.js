// Driving your own car (D141): the Car app on the phone picks where to go, then you drive
// there on a road seen from above. Looking after it (D142): petrol and new tyres at the petrol
// station, and the breakdown truck when you are stuck. Installed by game.js, which owns the
// shared state.

import { makeRoute, startDrive, driveStep, stopName, CAR_STOPS, FINE, NEW_CAR, PETROL_PRICE, TRUCK_PRICE, TRUCK_MINUTES, tyrePrice } from '../driving.js';
import { rng } from '../list.js';
import { beep } from '../audio.js';
import { money } from '../catalogue.js';
import { drawDrive, drawGarage, GARAGE_ROWS } from '../../ui/drive.js';

export function installDriveScene(core) {
  const { g, ctx, input, VIEW, say, round2 } = core;

  // What must be paid comes out of your purse, and what the purse cannot cover goes on your
  // Loyds card: a fine, or the breakdown truck.
  function mustPay(amount) {
    const fromPurse = Math.min(g.purse, amount);
    g.purse = round2(g.purse - fromPurse);
    if (fromPurse < amount) g.card = { ...(g.card ?? { owed: 0 }), owed: round2((g.card?.owed ?? 0) + amount - fromPurse) };
  }

  // A fine arrives as a message on your phone, and the Car app keeps the list.
  function fine(reason) {
    mustPay(FINE);
    g.fines = [...(g.fines ?? []), { day: g.day, reason }].slice(-20);
    say(`📱 New message: a ${money(FINE)} fine for ${reason}.`, 3.5);
    beep({ freq: 200, length: 0.2, type: 'square', gain: 0.04 });
  }

  const myCar = () => (typeof g.car === 'object' && g.car ? g.car : { ...NEW_CAR });

  function startDriving(from, to, back, stops) {
    const random = rng(Date.now());
    g.drive = { ...startDrive(makeRoute(from, to, random, stops, myCar()), myCar()), back, random, arrivedT: 0 };
    g.state = 'drive';
  }

  // Where the car comes out: the same spots as the bus, the train and the Uber.
  function arriveAt(id) {
    if (id === 'street') core.arriveStreet(null);
    else if (id === 'high') core.arriveOn('high', 'bus');
    else if (id === 'sea') core.arrivePlace('seaside', 'train');
    else if (id === 'airport') core.arrivePlace('airport', 'uber');
    else if (id === 'garage') openGarage();
    else core.goHomeOutside();
  }

  function updateDrive(dt) {
    const d = g.drive;
    if (d.stuck) {
      // Stuck by the road: only the breakdown truck gets you going again.
      if (!input.tapped('Enter') && !input.tapped('Space')) return;
      g.car = { ...d.car };
      g.drive = null;
      mustPay(TRUCK_PRICE);
      g.time += TRUCK_MINUTES;
      openGarage();
      say(`The breakdown truck towed you to the petrol station: ${money(TRUCK_PRICE)}, and an hour gone.`, 4);
      return;
    }
    if (d.done) {
      d.arrivedT += dt;
      if (d.arrivedT < 1.2 && !input.tapped('Enter')) return;
      const { done, route } = d;
      g.car = { ...d.car };
      g.drive = null;
      arriveAt(done);
      if (done !== route.to) say(`Oops! Wrong lane: you've ended up at ${stopName(done).toLowerCase()}, not ${stopName(route.to).toLowerCase()}.`, 4);
      return;
    }
    if (input.tapped('Escape')) { g.car = { ...d.car }; g.state = d.back; g.drive = null; say('You parked and got out.', 2); return; }
    const controls = { left: input.down('ArrowLeft'), right: input.down('ArrowRight'), up: input.down('ArrowUp'), down: input.down('ArrowDown') };
    const out = driveStep(d, controls, Math.min(dt, 0.05), d.random);
    g.drive = { ...out.drive, back: d.back, random: d.random, arrivedT: 0 };
    out.fines.forEach(fine);
    // Kept at once, so a refresh while stuck does not fill the tank back up.
    if (g.drive.stuck) { g.car = { ...g.drive.car }; beep({ freq: 120, length: 0.4, type: 'sawtooth', gain: 0.05 }); }
  }

  // The petrol station (D142): fill up, new tyres, or drive on from here.
  function openGarage() {
    g.garage = { index: 0, message: null };
    g.player = { ...core.newPlayer(), x: 200 };
    g.state = 'garage';
  }

  function updateGarage() {
    const ui = g.garage, car = myCar();
    if (input.tapped('ArrowUp')) ui.index = (ui.index + GARAGE_ROWS - 1) % GARAGE_ROWS;
    if (input.tapped('ArrowDown')) ui.index = (ui.index + 1) % GARAGE_ROWS;
    const d = core.digitTapped();
    if (d >= 1 && d <= GARAGE_ROWS) ui.index = d - 1;
    else if (input.tapped('Escape')) ui.index = GARAGE_ROWS - 1;
    else if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const buy = (price, what, next) => {
      if (g.purse < price) { ui.message = `You need ${money(price)} for ${what}.`; return; }
      g.purse = round2(g.purse - price);
      g.car = next;
      ui.message = null;
      beep({ freq: 760, length: 0.1, type: 'sine', gain: 0.04 });
      say(`${what[0].toUpperCase()}${what.slice(1)}: ${money(price)}`, 2);
    };
    if (ui.index === 0) {
      if (car.fuel >= 0.99) ui.message = 'Your tank is already full!';
      else buy(PETROL_PRICE, 'a full tank of petrol', { ...car, fuel: 1 });
    } else if (ui.index === 1) {
      if (car.tyres >= 0.99) ui.message = 'Your tyres are brand new!';
      else buy(tyrePrice(g.day), 'four new tyres', { ...car, tyres: 1 });
    } else {
      // Drive on: the Car app, from here.
      g.phone = { back: 'garage', app: 'car', index: 0, message: null };
      ui.index = 0;
      g.state = 'phone';
    }
  }

  const drawGarageScene = () => drawGarage(ctx, { ui: g.garage, car: myCar(), view: VIEW, t: g.clock, purse: g.purse, tyrePrice: tyrePrice(g.day), day: g.day });

  Object.assign(core, { startDriving, drawGarage: drawGarageScene });

  return {
    update: { drive: updateDrive, garage: updateGarage },
    draw: { drive: () => drawDrive(ctx, { drive: g.drive, view: VIEW, t: g.clock }), garage: drawGarageScene },
  };
}

export { CAR_STOPS };
