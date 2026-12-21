import test from 'node:test';
import assert from 'node:assert/strict';
import { HOMES, buyHome, tireMinutes, cupboardFull, homeOf, moveCost, VAN } from '../src/engine/homes.js';
import { swapMoney, SWAPS, SWAP_FEE, EURO_RATE, usesEuros, payEuros, E_CARD_LIMIT } from '../src/engine/currency.js';
import { bookRoom, checkOut, walletFor, fromWallet, isBusy, guestsAt } from '../src/engine/hotels.js';
import { favouriteOn, makeStamp, stampPrice, sellStamp, soldToday, BORDERS, BUYS_A_DAY, MAX_STAMPS, PICTURES, stampName } from '../src/engine/stamps.js';

test('the two mobile homes cost £150 on the street and £200 by the sea', () => {
  assert.equal(HOMES['mobile-street'].price, 150);
  assert.equal(HOMES['mobile-sea'].price, 200);
});

test('buying a home takes the price and the £10 van from your purse, and says how much more you need', () => {
  assert.deepEqual(buyHome(170, 'caravan', 'mobile-street'), { ok: true, purse: 10, home: 'mobile-street' });
  assert.deepEqual(buyHome(120.5, 'caravan', 'mobile-sea'), { ok: false, why: 'short', short: 89.5 });
});

test('the van is £10 within England and £40 to or from abroad', () => {
  assert.equal(moveCost('caravan', 'mobile-sea').van, VAN.england);
  assert.equal(moveCost('caravan', 'mobile-spain').van, VAN.abroad);
  assert.equal(moveCost('mobile-italy', 'mobile-street').van, VAN.abroad);
  assert.equal(VAN.england, 10);
  assert.equal(VAN.abroad, 40);
});

test('moving a mobile home costs only the van and any difference in price; you never move down', () => {
  assert.deepEqual(moveCost('mobile-street', 'mobile-france'), { home: 0, van: 40, total: 40 });
  assert.deepEqual(moveCost('mobile-street', 'mobile-sea'), { home: 50, van: 10, total: 60 });
  assert.deepEqual(moveCost('mobile-sea', 'mobile-street'), { home: 0, van: 10, total: 10 });
  assert.equal(buyHome(500, 'mobile-street', 'mobile-street').why, 'yours');
  assert.equal(buyHome(500, 'mobile-street', 'caravan').ok, false);
});

test('pounds swap into euros at €1.20 each, and back; the phone app takes a 50p fee', () => {
  const ten = SWAPS.find((s) => s.toEuros && s.pounds === 10);
  assert.deepEqual(swapMoney({ purse: 20, euros: 0 }, ten), { purse: 10, euros: 12 });
  assert.deepEqual(swapMoney({ purse: 20, euros: 0 }, ten, SWAP_FEE), { purse: 9.5, euros: 12 });
  assert.equal(swapMoney({ purse: 10.2, euros: 0 }, ten, SWAP_FEE), null, 'not enough for the fee too');
  const back = SWAPS.find((s) => !s.toEuros && s.pounds === 5);
  assert.deepEqual(swapMoney({ purse: 0, euros: 6 }, back, SWAP_FEE), { purse: 4.5, euros: 0 });
  assert.equal(swapMoney({ purse: 0, euros: 5 }, back), null);
  assert.equal(EURO_RATE, 1.2);
  assert.ok(usesEuros('france') && !usesEuros('seaside'));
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

test('abroad you pay from the E-purse first, then on E-Loyds until you owe more than €24', () => {
  assert.deepEqual(payEuros({ euros: 5, ecard: { owed: 0 } }, 2), { euros: 3, ecard: { owed: 0 }, onCard: false });
  assert.deepEqual(payEuros({ euros: 1, ecard: { owed: 0 } }, 2), { euros: 1, ecard: { owed: 2 }, onCard: true });
  assert.deepEqual(payEuros({ euros: 0, ecard: { owed: 24 } }, 7), { euros: 0, ecard: { owed: 31 }, onCard: true });
  assert.equal(payEuros({ euros: 0, ecard: { owed: 24.5 } }, 2), null, 'over €24 the card stops');
  assert.equal(E_CARD_LIMIT, 24);
});

test('a hotel abroad is booked and checked out on E-Loyds in euros; at home on Loyds in pounds', () => {
  const g = { purse: 50, euros: 0, card: { owed: 0 }, ecard: { owed: 0 }, booking: null };
  const quiet = [...Array(30).keys()].find((d) => !isBusy(guestsAt('spain', d, 600)));
  const out = bookRoom(walletFor(g, 'spain'), 'spain', 'simple', quiet, 600, 2);
  assert.equal(out.onCard, true);
  const done = checkOut(walletFor({ ...g, booking: out.booking }, 'spain'));
  assert.deepEqual(fromWallet('spain', done), { ecard: { owed: 4 } });
  assert.deepEqual(fromWallet('high', { purse: 3, card: { owed: 1 } }), { purse: 3, card: { owed: 1 } });
  const stopped = bookRoom(walletFor({ ...g, ecard: { owed: 30 } }, 'italy'), 'italy', 'simple', quiet, 600);
  assert.equal(stopped.why, 'money', 'E-Loyds stopped and no euros: even a full purse of pounds cannot pay');
});
