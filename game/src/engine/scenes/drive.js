// Driving your own car (D141): the Car app on the phone picks where to go, then you drive
// there on a road seen from above. Looking after it (D142): petrol and new tyres at the petrol
// station, and the breakdown truck when you are stuck. Installed by game.js, which owns the
// shared state.

import { makeRoute, startDrive, driveStep, slowDown, stopName, CAR_STOPS, FINE, NEW_CAR, PETROL_PRICE, TRUCK_PRICE, TRUCK_MINUTES, tyrePrice,
  ENGINE_PRICE, HOME_CHARGE_PRICE, FAST_CHARGE_PRICE, goElectric, gameMinutes, plugIn, chargedBy, unplug, garageChoices } from '../driving.js';
import { rng } from '../list.js';
import { beep } from '../audio.js';
import { money } from '../catalogue.js';
import { drawDrive, drawGarage } from '../../ui/drive.js';
import { parkedCar } from '../../art/car.js';
import { isAbroad } from '../homes.js';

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

  const now = () => gameMinutes(g.day, g.time);
  const myCar = () => (typeof g.car === 'object' && g.car ? chargedBy(g.car, now()) : { ...NEW_CAR });

  // Charging outside your front door (D143). Your car cannot cross the sea, so a home abroad
  // has no car at its door.
  const carAtHome = () => !!g.car && !isAbroad(g.home);
  function plugInCar() {
    if (!carAtHome() || !g.car.electric) return;
    const car = myCar(), full = car.fuel >= 0.99;
    if (full) say('Your battery is full! Ready to drive.', 2.5);
    else if (car.pluggedAt !== null) say(`Charging: ${Math.floor(car.fuel * 100)}%. It carries on while you do other things.`, 3);
    else if (g.purse < HOME_CHARGE_PRICE) say(`You need ${money(HOME_CHARGE_PRICE)} to charge your car.`, 3);
    else {
      g.purse = round2(g.purse - HOME_CHARGE_PRICE);
      g.car = plugIn(car, now());
      beep({ freq: 520, length: 0.15, type: 'sine', gain: 0.05 });
      say(`🔌 Plugged in: ${money(HOME_CHARGE_PRICE)}. A flat battery takes two hours, or have a sleep!`, 4);
    }
  }
  // What to add to the words at your own front door.
  function chargeWords() {
    if (!carAtHome() || !g.car.electric) return '';
    const car = myCar();
    if (car.fuel >= 0.99) return '  ·  🔋 Your car is full';
    return car.pluggedAt !== null ? `  ·  🔌 Charging ${Math.floor(car.fuel * 100)}%` : `  ·  C: plug in your car (${money(HOME_CHARGE_PRICE)})`;
  }
  function drawCarAtHome(x, ground, side) {
    if (!carAtHome()) return;
    const car = myCar();
    parkedCar(ctx, x, ground, { electric: car.electric, plugged: car.pluggedAt !== null && car.pluggedAt !== undefined, level: car.fuel }, side, g.clock);
  }

  function startDriving(from, to, back, stops) {
    const random = rng(Date.now());
    if (g.car) g.car = unplug(g.car, now());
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
    // One soft ding as the "Slow down!" warning comes up.
    if (slowDown(d) === null && slowDown(g.drive) !== null && !g.drive.speedFined) beep({ freq: 700, length: 0.18, type: 'sine', gain: 0.05 });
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
    const ui = g.garage, car = myCar(), choices = garageChoices(car), rows = choices.length;
    if (input.tapped('ArrowUp')) ui.index = (ui.index + rows - 1) % rows;
    if (input.tapped('ArrowDown')) ui.index = (ui.index + 1) % rows;
    const d = core.digitTapped();
    if (d >= 1 && d <= rows) ui.index = d - 1;
    else if (input.tapped('Escape')) ui.index = rows - 1;
    else if (!input.tapped('Enter') && !input.tapped('Space')) return;
    const buy = (price, what, next) => {
      if (g.purse < price) { ui.message = `You need ${money(price)} for ${what}.`; return; }
      g.purse = round2(g.purse - price);
      g.car = next;
      ui.message = null;
      beep({ freq: 760, length: 0.1, type: 'sine', gain: 0.04 });
      say(`${what[0].toUpperCase()}${what.slice(1)}: ${money(price)}`, 2);
    };
    const choice = choices[ui.index];
    if (choice === 'petrol') {
      if (car.fuel >= 0.99) ui.message = 'Your tank is already full!';
      else buy(PETROL_PRICE, 'a full tank of petrol', { ...car, fuel: 1 });
    } else if (choice === 'charge') {
      if (car.fuel >= 0.99) ui.message = 'Your battery is already full!';
      else buy(FAST_CHARGE_PRICE, 'a fast charge', { ...car, fuel: 1 });
    } else if (choice === 'engine') {
      buy(ENGINE_PRICE, 'an electric engine', goElectric(car));
      if (g.car.electric) { ui.index = 0; say('⚡ Your car is electric! Plug it in at home for £3. It goes twice as far.', 5); }
    } else if (choice === 'tyres') {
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

  Object.assign(core, { startDriving, drawGarage: drawGarageScene, myCar, plugInCar, chargeWords, drawCarAtHome });

  return {
    update: { drive: updateDrive, garage: updateGarage },
    draw: { drive: () => drawDrive(ctx, { drive: g.drive, view: VIEW, t: g.clock }), garage: drawGarageScene },
  };
}

export { CAR_STOPS };
