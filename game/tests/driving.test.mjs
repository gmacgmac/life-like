import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRoute, startDrive, driveStep, lightAt, limitAt, gotCar, laneOf, CAR_STOPS, LIGHT, FINE, LIGHT_WARNING, SPEEDING_SECONDS, lightAhead, slowDown, offRoad } from '../src/engine/driving.js';
import { rng } from '../src/engine/list.js';

const steady = (d) => ({ up: d.mph < 49 });
const still = () => 0.5;   // no wobble, so a test drives dead straight
const drive = (route, controls, seconds, random = still, dt = 1 / 30) => {
  let s = startDrive(route); const fines = [];
  for (let t = 0; t < seconds && !s.done; t += dt) {
    const out = driveStep(s, typeof controls === 'function' ? controls(s) : controls, dt, random);
    s = out.drive; fines.push(...out.fines);
  }
  return { s, fines };
};
// A road with no lights in the way, to test one rule at a time.
const plain = (over = {}) => ({ from: 'street', to: 'sea', zones: [{ at: 0, limit: 50 }], lights: [],
  junction: { at: 1600, lanes: ['airport', 'sea', 'high'] }, ...over });

// Somebody who sees everything four tenths of a second late, steering for `lane`.
const slowDriver = (lane) => {
  const seen = [];
  return (s) => { seen.push(s); const p = seen[Math.max(0, seen.length - 13)]; return { ...steady(p), left: p.x > lane + 0.2, right: p.x < lane - 0.2 }; };
};

test('a driver who reacts slowly can hold a lane, change lanes and stay on the road', () => {
  for (let i = 0; i < 60; i++) {
    const lane = i % 3, steer = slowDriver(lane);
    let off = false;
    const { s, fines } = drive(plain(), (d) => { off ||= offRoad(d.x); return steer(d); }, 120, rng(i + 1));
    assert.equal(s.done, plain().junction.lanes[lane], `trip ${i}`);
    assert.equal(off, false, `trip ${i} stays off the grass`);
    assert.deepEqual(fines, []);
  }
});

test('five van rounds earn the car', () => {
  assert.equal(gotCar(4), false);
  assert.equal(gotCar(5), true);
});

test('a route has two lights, three speed zones, and a junction with your stop in one lane of three', () => {
  const random = rng(2);
  for (let i = 0; i < 100; i++) {
    const r = makeRoute('street', 'sea', random);
    assert.equal(r.lights.length, 2);
    assert.equal(r.zones.length, 3);
    assert.ok(r.zones.every((z) => [40, 50, 60].includes(z.limit)));
    assert.equal(r.junction.lanes.length, 3);
    assert.equal(new Set(r.junction.lanes).size, 3);
    assert.ok(r.junction.lanes.includes('sea'));
    assert.ok(!r.junction.lanes.includes('street'), 'never back where you started');
    assert.ok(r.junction.lanes.every((id) => CAR_STOPS.some((s) => s.id === id)));
  }
  assert.equal(limitAt({ zones: [{ at: 0, limit: 30 }, { at: 150, limit: 20 }] }, 160), 20);
});

test('lights go green, amber, red, and round again', () => {
  const light = { at: 100, offset: 0 };
  assert.equal(lightAt(light, 1), 'green');
  assert.equal(lightAt(light, LIGHT.green + 0.5), 'amber');
  assert.equal(lightAt(light, LIGHT.green + LIGHT.amber + 1), 'red');
  assert.equal(lightAt(light, LIGHT.green + LIGHT.amber + LIGHT.red + 1), 'green');
});

test('keeping to the limit costs nothing, and you arrive in the lane you kept to', () => {
  const { s, fines } = drive(plain(), steady, 120);
  assert.deepEqual(fines, []);
  assert.equal(s.done, 'sea');
  assert.ok(s.t > 20 && s.t < 45, `about half a minute, took ${s.t}`);
});

test('speeding all the way is one £10 fine a trip, even through three zones', () => {
  const zones = [{ at: 0, limit: 50 }, { at: 600, limit: 40 }, { at: 1160, limit: 50 }];
  const { fines } = drive(plain({ zones }), { up: true }, 120);
  assert.equal(fines.length, 1);
  assert.match(fines[0], /speeding/);
  assert.equal(FINE, 10);
});

test('going too fast is a warning first; slow down in time and there is no fine', () => {
  // Up to top speed, then off the pedal and on the brake once the warning is half used up.
  let warned = false;
  const { fines } = drive(plain(), (d) => { if (slowDown(d) !== null) warned = true; return slowDown(d) !== null && slowDown(d) < 0.5 ? { down: true } : { up: true }; }, 120);
  assert.ok(warned);
  assert.deepEqual(fines, []);
  assert.equal(slowDown(startDrive(plain())), null, 'no warning when you are not speeding');
  assert.ok(SPEEDING_SECONDS >= 4);
});

test('you are told about a light far enough ahead to stop from top speed', () => {
  const light = { at: 900, offset: 0 }, route = plain({ lights: [light] });
  assert.equal(lightAhead(route, 900 - LIGHT_WARNING - 1), null);
  assert.equal(lightAhead(route, 900 - LIGHT_WARNING + 1), light);
  assert.equal(lightAhead(route, 901), null, 'behind you, it no longer matters');
  // Flat out, then braking a whole second after the warning.
  let s = startDrive(route), seen = null;
  for (let t = 0; t < 120 && !(seen && s.mph === 0); t += 1 / 30) {
    if (lightAhead(route, s.d)) seen ??= s.t;
    s = driveStep(s, seen && s.t > seen + 1 ? { down: true } : { up: true }, 1 / 30, still).drive;
  }
  assert.ok(s.d < 900, `stopped at ${s.d}`);
});

test('going through a red light is a fine; waiting for green is not', () => {
  // A light that is red from the start for a few seconds, 20 metres up the road.
  const light = { at: 20, offset: LIGHT.green + LIGHT.amber };
  const rushed = drive(plain({ lights: [light] }), steady, 120);
  assert.ok(rushed.fines.includes('going through a red light'));
  const waited = drive(plain({ lights: [light] }), (d) => (d.d > 5 && lightAt(light, d.t) !== 'green' ? { down: true } : steady(d)), 120);
  assert.ok(!waited.fines.includes('going through a red light'));
});

test('the wrong lane takes you somewhere else', () => {
  const { s } = drive(plain(), (d) => ({ ...steady(d), left: d.x > 0.05 }), 120);
  assert.equal(laneOf(s.x), 0);
  assert.equal(s.done, 'airport');
});

test('the car wanders on its own, so you have to keep steering', () => {
  const { s } = drive({ ...plain(), zones: [{ at: 0, limit: 50 }] }, { up: true }, 120, rng(5));
  const moved = s.x !== 1;
  assert.ok(moved, 'left alone, it drifts');
});

import { NEW_CAR, tyresWorn, tyrePrice, busyDay, flatChance, WORN } from '../src/engine/driving.js';

test('a full tank lasts four drives, and running dry leaves you stuck', () => {
  let car = { ...NEW_CAR };
  for (let i = 0; i < 4; i++) {
    const { s } = (() => { let s = startDrive(plain(), car); for (let t = 0; t < 120 && !s.done && !s.stuck; t += 1 / 30) s = driveStep(s, steady(s), 1 / 30, still).drive; return { s }; })();
    if (i < 3) assert.equal(s.done, 'sea', `drive ${i + 1} gets there`);
    car = s.car;
  }
  assert.ok(car.fuel < 0.02, 'the fourth drive uses the last of it');
  let s = startDrive(plain(), { fuel: 0.05, tyres: 1 });
  for (let t = 0; t < 120 && !s.done && !s.stuck; t += 1 / 30) s = driveStep(s, steady(s), 1 / 30, still).drive;
  assert.equal(s.stuck, 'petrol');
  assert.equal(s.done, null);
});

test('tyres wear out after ten drives', () => {
  let car = { fuel: 1, tyres: 1 };
  for (let i = 0; i < 9; i++) {
    let s = startDrive(plain(), { ...car, fuel: 1 });
    for (let t = 0; t < 120 && !s.done && !s.stuck; t += 1 / 30) s = driveStep(s, steady(s), 1 / 30, still).drive;
    car = s.car;
  }
  assert.equal(tyresWorn(car), false, 'nine drives in, still good');
  let s = startDrive(plain(), { ...car, fuel: 1 });
  for (let t = 0; t < 120 && !s.done && !s.stuck; t += 1 / 30) s = driveStep(s, steady(s), 1 / 30, still).drive;
  assert.equal(tyresWorn(s.car), true, 'worn after the tenth');
});

test('worn tyres brake badly, so a late stop slides through the red light', () => {
  // Red just as the car comes up to it, about six seconds in.
  const light = { at: 300, offset: LIGHT.green + LIGHT.amber - 5 };
  const brakeLate = (d) => (d.d > 255 ? { down: true } : steady(d));
  const good = drive(plain({ lights: [light] }), brakeLate, 120);
  assert.deepEqual(good.fines, [], 'good tyres stop in time');
  let s = startDrive(plain({ lights: [light] }), { fuel: 1, tyres: 0.1 }); const fines = [];
  for (let t = 0; t < 120 && !s.done; t += 1 / 30) { const out = driveStep(s, brakeLate(s), 1 / 30, still); s = out.drive; fines.push(...out.fines); }
  assert.ok(fines.includes('sliding through a red light on worn tyres'));
});

test('only worn tyres go flat, worse the more worn; a flat leaves you stuck', () => {
  assert.equal(flatChance({ tyres: 1 }), 0);
  assert.equal(flatChance({ tyres: WORN }), 0);
  assert.ok(flatChance({ tyres: 0.2 }) > 0 && flatChance({ tyres: 0 }) > flatChance({ tyres: 0.2 }));
  const random = rng(6);
  const good = Array.from({ length: 100 }, () => makeRoute('street', 'sea', random, undefined, { tyres: 1 }));
  assert.ok(good.every((r) => r.flatAt === null));
  let s = startDrive(plain({ flatAt: 120 }), { fuel: 1, tyres: 0.1 });
  for (let t = 0; t < 120 && !s.done && !s.stuck; t += 1 / 30) s = driveStep(s, steady(s), 1 / 30, still).drive;
  assert.equal(s.stuck, 'tyre');
});

test('new tyres cost £25 on a busy day and £20 on a quiet one, the same all day', () => {
  const prices = Array.from({ length: 40 }, (_, i) => tyrePrice(i + 1));
  assert.ok(prices.every((p) => p === 20 || p === 25));
  assert.ok(prices.includes(20) && prices.includes(25), 'both kinds of day happen');
  assert.equal(tyrePrice(7), tyrePrice(7));
  assert.equal(tyrePrice(7) === 25, busyDay(7));
});

import { goElectric, plugIn, chargedBy, unplug, gameMinutes, garageChoices, CHARGE_MINUTES, HOME_CHARGE_PRICE, FAST_CHARGE_PRICE, PETROL_PRICE } from '../src/engine/driving.js';

const oneDrive = (car) => {
  let s = startDrive(plain(), car);
  for (let t = 0; t < 120 && !s.done && !s.stuck; t += 1 / 30) s = driveStep(s, steady(s), 1 / 30, still).drive;
  return s;
};

test('the electric engine comes fully charged, keeps your tyres, and goes twice as far as a tank', () => {
  let car = goElectric({ ...NEW_CAR, fuel: 0.1, tyres: 0.9 });
  assert.deepEqual([car.electric, car.fuel, car.tyres], [true, 1, 0.9]);
  for (let i = 0; i < 7; i++) {
    const s = oneDrive({ ...car, tyres: 1 });
    assert.equal(s.done, 'sea', `drive ${i + 1} gets there`);
    car = s.car;
  }
  assert.ok(car.fuel > 0.1 && car.fuel < 0.15, 'one more drive left in it');
  assert.equal(oneDrive({ ...car, fuel: 0.02 }).stuck, 'battery', 'a flat battery leaves you stuck');
});

test('plugged in at home the battery fills over two hours, through the night too, and no further', () => {
  const at = gameMinutes(3, 600);
  const car = plugIn({ ...goElectric(NEW_CAR), fuel: 0 }, at);
  assert.equal(chargedBy(car, at).fuel, 0);
  assert.equal(chargedBy(car, at + CHARGE_MINUTES / 2).fuel, 0.5);
  assert.equal(chargedBy(car, at + CHARGE_MINUTES * 5).fuel, 1);
  const late = plugIn({ ...car, fuel: 0 }, gameMinutes(3, 23 * 60));
  assert.equal(chargedBy(late, gameMinutes(4, 8 * 60)).fuel, 1, 'full by the morning');
  const off = unplug(car, at + CHARGE_MINUTES / 2);
  assert.deepEqual([off.fuel, off.pluggedAt], [0.5, null]);
  assert.equal(chargedBy(off, at + 9999).fuel, 0.5, 'unplugged, it stops filling');
});

test('charging at home is the cheapest, and the petrol station suits the car you have', () => {
  assert.ok(HOME_CHARGE_PRICE < FAST_CHARGE_PRICE && FAST_CHARGE_PRICE < PETROL_PRICE);
  assert.ok(garageChoices(NEW_CAR).includes('engine') && garageChoices(NEW_CAR).includes('petrol'));
  const electric = garageChoices(goElectric(NEW_CAR));
  assert.ok(electric.includes('charge') && !electric.includes('petrol') && !electric.includes('engine'));
});
