import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRoute, startDrive, driveStep, lightAt, limitAt, gotCar, laneOf, CAR_STOPS, ROUTE_LENGTH, LIGHT, FINE } from '../src/engine/driving.js';
import { rng } from '../src/engine/list.js';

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
const plain = (over = {}) => ({ from: 'street', to: 'sea', zones: [{ at: 0, limit: 30 }], lights: [],
  junction: { at: 400, lanes: ['airport', 'sea', 'high'] }, ...over });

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
    assert.ok(r.zones.every((z) => [20, 30, 40].includes(z.limit)));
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
  const { s, fines } = drive(plain(), (d) => ({ up: d.mph < 29 }), 120);
  assert.deepEqual(fines, []);
  assert.equal(s.done, 'sea');
  assert.ok(s.t > 20 && s.t < 45, `about half a minute, took ${s.t}`);
});

test('speeding is one £10 fine a zone, not one every second', () => {
  const { fines } = drive(plain(), { up: true }, 120);
  assert.equal(fines.length, 1);
  assert.match(fines[0], /speeding/);
  assert.equal(FINE, 10);
});

test('going through a red light is a fine; waiting for green is not', () => {
  // A light that is red from the start for four seconds, 20 metres up the road.
  const light = { at: 20, offset: LIGHT.green + LIGHT.amber };
  const rushed = drive(plain({ lights: [light] }), (d) => ({ up: d.mph < 29 }), 120);
  assert.ok(rushed.fines.includes('going through a red light'));
  const waited = drive(plain({ lights: [light] }), (d) => (d.d > 15 && lightAt(light, d.t) !== 'green' ? { down: true } : { up: d.mph < 29 }), 120);
  assert.ok(!waited.fines.includes('going through a red light'));
});

test('the wrong lane takes you somewhere else', () => {
  const { s } = drive(plain(), (d) => ({ up: d.mph < 29, left: d.x > 0.05 }), 120);
  assert.equal(laneOf(s.x), 0);
  assert.equal(s.done, 'airport');
});

test('the car wanders on its own, so you have to keep steering', () => {
  const { s } = drive({ ...plain(), zones: [{ at: 0, limit: 50 }] }, { up: true }, 120, rng(5));
  const moved = s.x !== 1;
  assert.ok(moved, 'left alone, it drifts');
  assert.ok(ROUTE_LENGTH > 0);
});
