import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RIVER, riverRide, riverStep } from '../src/engine/travel.js';
import { rng } from '../src/engine/list.js';

// Rides with an empty river, so only paddling and the race are being measured.
const clear = (from, mode) => ({ ...riverRide(from, mode, rng(1)), obstacles: [] });
const FRAME = 1 / 60;
// Paddles (← → in turn, a stroke every few frames) or drifts until the boat arrives.
function ride(start, { paddle = false, steer = () => 0 } = {}) {
  let r = start, frames = 0;
  while (!r.done && frames < 60 * 120) {
    r = riverStep(r, FRAME, { stroke: paddle && frames % 6 === 0, steer: steer(r) });
    frames += 1;
  }
  return { ride: r, secs: frames * FRAME };
}

test('the boat goes the other way from each dock, and only a race has another boat', () => {
  assert.equal(riverRide('high', 'calm', rng(2)).to, 'sea');
  assert.equal(riverRide('sea', 'race', rng(2)).to, 'high');
  assert.equal(riverRide('high', 'calm', rng(2)).rival, null);
  assert.equal(riverRide('high', 'race', rng(2)).rival, 0);
});

test('the river has ducks, rocks and logs all the way along, but none at the very start or end', () => {
  const { obstacles } = riverRide('high', 'calm', rng(3));
  assert.ok(obstacles.length >= 6);
  assert.ok(obstacles.every((o) => o.at >= 0.1 && o.at < 0.94 && o.lane >= 0 && o.lane <= 1));
  assert.ok(obstacles.every((o) => ['duck', 'rock', 'log'].includes(o.kind)));
});

test('drifting takes about thirty seconds, and paddling about ten', () => {
  assert.ok(Math.abs(ride(clear('high', 'calm')).secs - RIVER.drift) < 1);
  assert.ok(Math.abs(ride(clear('high', 'calm'), { paddle: true }).secs - RIVER.paddled) < 1.5);
});

test('bumping something stops your paddling and slows you right down', () => {
  const rock = { at: 0.2, lane: 0.5, kind: 'rock', hit: false };
  const start = { ...clear('high', 'calm'), progress: 0.19, obstacles: [rock] };
  let hitIt = start, missedIt = { ...start, lane: 0 };
  for (let i = 0; i < 60; i++) {
    hitIt = riverStep(hitIt, FRAME, { stroke: i % 6 === 0 });
    missedIt = riverStep(missedIt, FRAME, { stroke: i % 6 === 0 });
  }
  assert.equal(hitIt.obstacles[0].hit, true);
  assert.equal(hitIt.bumped, 'rock', 'what you bumped is remembered after the moment you hit it');
  assert.equal(missedIt.obstacles[0].hit, false);
  assert.ok(missedIt.progress - start.progress > 3 * (hitIt.progress - start.progress));
});

test('↑ ↓ steer across the river, and the banks stop you', () => {
  let r = clear('high', 'calm');
  for (let i = 0; i < 120; i++) r = riverStep(r, FRAME, { steer: -1 });
  assert.equal(r.lane, 0);
  for (let i = 0; i < 20; i++) r = riverStep(r, FRAME, { steer: 1 });
  assert.ok(r.lane > 0.3 && r.lane < 0.6);
});

test('paddling well wins the race; drifting loses it', () => {
  assert.equal(ride(clear('high', 'race'), { paddle: true }).ride.won, true);
  assert.equal(ride(clear('high', 'race')).ride.won, false);
  assert.equal(ride(clear('high', 'calm'), { paddle: true }).ride.won, false);
});

test('steering round everything in a real river still wins the race', () => {
  const start = riverRide('sea', 'race', rng(5));
  const next = (r) => r.obstacles.find((o) => !o.hit && o.at > r.progress - 0.02);
  const dodge = (r) => {
    const o = next(r);
    if (!o || o.at - r.progress > 0.06) return 0;
    const away = o.lane < 0.5 ? 1 : 0;
    return Math.sign(away - r.lane);
  };
  const { ride: end } = ride(start, { paddle: true, steer: dodge });
  assert.equal(end.obstacles.filter((o) => o.hit).length, 0);
  assert.equal(end.won, true);
});
