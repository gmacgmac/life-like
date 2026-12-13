import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/engine/list.js';
import { makeRound, houseAt, deliver, drive, HOUSES, ROAD_END } from '../src/engine/van.js';
import { SHIFTS, bellAfter, shiftPay, PAY } from '../src/engine/office.js';

test('a round is twelve numbered houses and six different deliveries among them', () => {
  for (let seed = 1; seed < 30; seed++) {
    const round = makeRound(rng(seed), SHIFTS.van.size);
    assert.deepEqual(round.houses.map((h) => h.number), Array.from({ length: HOUSES }, (_, i) => i + 1));
    assert.equal(round.drops.length, 6);
    assert.equal(new Set(round.drops).size, 6);
    for (const n of round.drops) assert.ok(n >= 1 && n <= HOUSES);
  }
});

test('delivering counts only at the right door: the wrong door is wrong, the road between is nowhere', () => {
  const round = makeRound(rng(3));
  const [five, six] = [round.houses[4], round.houses[5]];
  assert.equal(houseAt(round, five.x + 20), five);
  assert.equal(deliver(round, five.x, 5), 'right');
  assert.equal(deliver(round, six.x, 5), 'wrong');
  assert.equal(deliver(round, (five.x + six.x) / 2, 5), 'none');
});

test('the van drives both ways and never leaves the road', () => {
  assert.ok(drive(500, 1, 0.5) > 500);
  assert.ok(drive(500, -1, 0.5) < 500);
  assert.equal(drive(500, 0, 0.5), 500);
  assert.ok(drive(150, -1, 10) >= 120);
  assert.ok(drive(ROAD_END - 150, 1, 10) <= ROAD_END - 120);
  const round = makeRound(rng(1));
  for (const h of round.houses) assert.ok(h.x > 120 && h.x < ROAD_END - 120, 'every door is reachable');
});

test('a van round: lunch after three, home after six, at a driving pace', () => {
  const van = SHIFTS.van;
  assert.deepEqual([2, 3, 4, 6].map((n) => bellAfter(n, van)), [null, 'lunch', null, 'home']);
  assert.equal(shiftPay({ mistakes: 0, seconds: 60, customers: 6, pace: van }).pay, PAY.great);
  assert.equal(shiftPay({ mistakes: 1, seconds: 150, customers: 6, pace: van }).pay, PAY.good);
  assert.equal(shiftPay({ mistakes: 0, seconds: 300, customers: 6, pace: van }).pay, PAY.lazy);
});
