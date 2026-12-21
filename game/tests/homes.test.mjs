import test from 'node:test';
import assert from 'node:assert/strict';
import { HOMES, buyHome, tireMinutes, cupboardFull, homeOf } from '../src/engine/homes.js';
import { favouriteOn, makeStamp, stampPrice, sellStamp, soldToday, BORDERS, BUYS_A_DAY, MAX_STAMPS, PICTURES, stampName } from '../src/engine/stamps.js';

test('the two mobile homes cost £150 on the street and £200 by the sea', () => {
  assert.equal(HOMES['mobile-street'].price, 150);
  assert.equal(HOMES['mobile-sea'].price, 200);
});

test('buying a home takes the price from your purse, and says how much more you need', () => {
  assert.deepEqual(buyHome(160, 'caravan', 'mobile-street'), { ok: true, purse: 10, home: 'mobile-street' });
  assert.deepEqual(buyHome(120.5, 'caravan', 'mobile-sea'), { ok: false, why: 'short', short: 79.5 });
});

test('you only move up: not into the home you have, nor sideways to the other mobile home', () => {
  assert.equal(buyHome(500, 'mobile-street', 'mobile-street').why, 'yours');
  assert.equal(buyHome(500, 'mobile-street', 'mobile-sea').why, 'have-one');
  assert.equal(buyHome(500, 'caravan', 'caravan').ok, false);
});

test('you tire more slowly in a mobile home, most of all by the sea', () => {
  const day = 600;
  assert.equal(tireMinutes('caravan', day), day);
  assert.ok(tireMinutes('mobile-street', day) < day);
  assert.ok(tireMinutes('mobile-sea', day) < tireMinutes('mobile-street', day));
  assert.equal(tireMinutes('nonsense', day), day, 'an unknown home is the caravan');
});

test('a mobile home cupboard holds twice what the caravan does', () => {
  const things = Array(20).fill({});
  assert.equal(cupboardFull('caravan', things), true);
  assert.equal(cupboardFull('mobile-street', things), false);
  assert.equal(homeOf('mobile-sea').cupboard, 2 * homeOf('caravan').cupboard);
});

test('the favourite picture is the same all day, changes every day, and is never the same two days running', () => {
  assert.equal(favouriteOn(4).id, favouriteOn(4).id);
  const seen = new Set();
  for (let d = 1; d < 60; d++) {
    assert.notEqual(favouriteOn(d).id, favouriteOn(d + 1).id);
    seen.add(favouriteOn(d).id);
  }
  assert.equal(seen.size, PICTURES.length, 'every picture gets its day');
});

test('a fancy stamp takes three times as long and sells for more; the favourite sells for double', () => {
  const [plain, fancy] = BORDERS;
  assert.equal(fancy.minutes, 3 * plain.minutes);
  const fav = favouriteOn(3).id;
  const other = PICTURES.find((p) => p.id !== fav).id;
  const made = makeStamp([], { picture: other, colour: 'red', border: 'gold' });
  assert.equal(made.minutes, fancy.minutes);
  assert.ok(stampPrice(made.stamps[0], 3) > stampPrice({ picture: other, colour: 'red', border: 'plain' }, 3));
  assert.equal(stampPrice({ picture: fav, colour: 'red', border: 'plain' }, 3), 2 * plain.price);
  assert.equal(stampName(made.stamps[0]), `Fancy red ${PICTURES.find((p) => p.id === other).name.toLowerCase()}`);
});

test('you can carry up to twelve stamps, and a made-up design is refused', () => {
  const full = Array(MAX_STAMPS).fill({ picture: 'cat', colour: 'red', border: 'plain' });
  assert.equal(makeStamp(full, { picture: 'cat', colour: 'red', border: 'plain' }), null);
  assert.equal(makeStamp([], { picture: 'unicorn', colour: 'red', border: 'plain' }), null);
});

test('each buyer takes three stamps a day, counting afresh the next day', () => {
  let have = { stamps: Array(5).fill({ picture: 'cat', colour: 'blue', border: 'plain' }), sales: null, purse: 0 };
  for (let i = 0; i < BUYS_A_DAY; i++) have = { ...have, ...sellStamp(have, 0, 'waitrose', 2) };
  assert.equal(have.stamps.length, 2);
  assert.ok(have.purse > 0);
  assert.deepEqual(sellStamp(have, 0, 'waitrose', 2), { full: true });
  assert.ok(sellStamp(have, 0, 'post', 2).paid > 0, 'the post office buys its own three');
  assert.equal(soldToday(have.sales, 'waitrose', 3), 0);
  assert.ok(sellStamp(have, 0, 'waitrose', 3).paid > 0);
});
