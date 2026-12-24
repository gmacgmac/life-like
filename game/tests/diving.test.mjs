import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newDive, diveStep, judge, pressWorth, airSecs, heightAt, winNight, countDive, divesLeft, poolOpen,
  BOUNCE_SECS, DIP, DROP, DIVES_A_DAY, POOL_SHUTS } from '../src/engine/diving.js';
import { bookRoom, bill, checkOut } from '../src/engine/hotels.js';

// Dives with each press `late` seconds after the dip, curled up until `letGo` seconds in the air.
function play(late, letGo, { mash = false } = {}) {
  let d = newDive();
  const dt = 1 / 60;
  while (d.stage !== 'splash') {
    const before = d.t;
    const press = d.stage === 'bounce' && (mash ? Math.floor(before * 60) % 4 === 0 : before < DIP + late && before + dt >= DIP + late);
    d = diveStep(d, dt, press, d.stage === 'air' && d.t < letGo);
  }
  return d;
}

test('pressing just as the board dips is worth the most, and far from it nothing', () => {
  assert.equal(pressWorth(DIP), 1);
  assert.equal(pressWorth(DIP + 0.06), 1);
  assert.ok(pressWorth(DIP - 0.2) < 0.6 && pressWorth(DIP - 0.2) > 0);
  assert.equal(pressWorth(0.3), 0);
});

test('better bounces send you higher for longer, and you always end at the water', () => {
  assert.ok(airSecs(1) > airSecs(0.5) && airSecs(0.5) > airSecs(0));
  for (const p of [0, 0.5, 1]) assert.ok(Math.abs(heightAt(p, airSecs(p)) + DROP) < 1e-6);
  const top = (p) => Math.max(...Array.from({ length: 50 }, (_, i) => heightAt(p, (i / 50) * airSecs(p))));
  assert.ok(top(1) > top(0) + 60);
});

test('a perfect 10 needs three good bounces, two somersaults and a neat splash', () => {
  const best = play(0, 1.55);
  assert.deepEqual([best.marks, best.mark, best.entry], [[10, 10, 10], 10, 'neat']);
  assert.ok(play(0.16, 1.55).mark < 10, 'sloppy bounces');
  assert.ok(play(0, 0.75).mark < 10, 'one somersault');
  assert.ok(play(0, 9).mark < 10, 'never let go');
});

test('a perfect 10 is fair: a few hundredths of a second out still does it', () => {
  for (const late of [-0.05, 0.05]) for (const letGo of [1.5, 1.57, 1.65]) assert.equal(play(late, letGo).mark, 10, `${late} ${letGo}`);
});

test('letting go too late, even off three perfect bounces, is a belly flop', () => {
  const late = play(0, 1.8);
  assert.equal(late.entry, 'flop');
  assert.ok(late.marks[2] <= 2 && late.mark < 9, `${late.marks}`);
});

test('tapping fast does not help, and doing nothing is a plain jump', () => {
  assert.equal(play(0, 1.55, { mash: true }).marks[0], 1);
  const still = play(9, 0);
  assert.equal(still.somersaults, 0);
  assert.ok(still.mark >= 1 && still.mark < 6);
});

test('going in flat is a belly flop, still curled up is a cannonball, and the marks go from 1 to 10', () => {
  assert.equal(judge({ power: 1, turns: 1.25, tucked: false }).entry, 'flop');
  assert.equal(judge({ power: 1, turns: 1.25, tucked: false }).marks[2], 1);
  assert.equal(judge({ power: 1, turns: 2, tucked: true }).entry, 'cannonball');
  assert.ok(judge({ power: 1, turns: 2, tucked: true }).marks[2] <= 4);
  for (const power of [0, 0.4, 1]) for (let turns = 0; turns < 3; turns += 0.07) {
    const { marks, mark } = judge({ power, turns, tucked: false });
    for (const m of [...marks, mark]) assert.ok(Number.isInteger(m) && m >= 1 && m <= 10, `${power} ${turns} ${marks}`);
  }
});

test('three dives a day, until nine at night', () => {
  let b = { hotel: 'high', nights: 3 };
  for (let n = DIVES_A_DAY; n > 0; n--) { assert.equal(divesLeft(b, 4), n); b = countDive(b, 4); }
  assert.equal(divesLeft(b, 4), 0);
  assert.equal(divesLeft(b, 5), DIVES_A_DAY);
  assert.ok(poolOpen(POOL_SHUTS - 1) && !poolOpen(POOL_SHUTS));
});

test('a perfect 10 takes that night off the bill, once a day', () => {
  const { booking, purse } = bookRoom({ purse: 10, booking: null, card: { owed: 0 } }, 'spain', 'suite', 2, 600, 2);
  assert.equal(bill(booking), booking.price * 2);
  const one = winNight({ booking, purse }, 2);
  assert.deepEqual([one.won, one.back, one.purse, bill(one.booking)], [true, 0, 10, booking.price]);
  assert.equal(winNight(one, 2).won, false);
  const two = winNight(one, 3);
  assert.equal(bill(two.booking), 0);
  assert.deepEqual(checkOut({ booking: two.booking, card: { owed: 3 } }).card, { owed: 3 });
});

test('a stay you have already paid for gives you the money back', () => {
  const { booking, purse } = bookRoom({ purse: 10, booking: null, card: { owed: 99 } }, 'high', 'tv', 2, 600, 2);
  const out = winNight({ booking, purse }, 2);
  assert.deepEqual([out.back, out.purse], [booking.price, purse + booking.price]);
  assert.equal(bill(out.booking), 0);
});
