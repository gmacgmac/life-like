import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOTELS, HOTEL_IDS, ROOMS, guestsAt, isBusy, roomPrice, bookRoom, bookedHere, EVENING, stayOver, checkOut, bill,
  cardWorks, payBack, payCardOrPurse, CARD_LIMIT, fridgeFor, FRIDGE } from '../src/engine/hotels.js';

test('there is a hotel at the seaside, on the High Street and in every country', () => {
  assert.deepEqual([...HOTEL_IDS].sort(), ['france', 'high', 'italy', 'seaside', 'spain']);
});

test('rooms cost less at home than abroad, and a pound more when the hotel is busy', () => {
  const quiet = (h) => ROOMS.map((r) => roomPrice(h, r.id, false));
  assert.deepEqual(quiet('seaside'), [1, 2, 4]);
  assert.deepEqual(quiet('high'), [1, 2, 4]);
  for (const h of ['italy', 'france', 'spain']) assert.deepEqual(quiet(h), [2, 3, 6]);
  assert.equal(roomPrice('spain', 'suite', true), 7);
});

test('a hotel has the same guests all afternoon, and more in the evening', () => {
  for (const h of HOTEL_IDS) for (const day of [1, 2, 3, 9]) {
    const day1 = guestsAt(h, day, 9 * 60);
    assert.equal(guestsAt(h, day, 16 * 60), day1);
    assert.equal(guestsAt(h, day, EVENING + 60), day1 + 2);
    assert.ok(day1 >= 0 && day1 <= 4);
  }
  const busyDays = HOTEL_IDS.flatMap((h) => [1, 2, 3, 4, 5].map((d) => isBusy(guestsAt(h, d, 20 * 60))));
  assert.ok(busyDays.includes(true) && busyDays.includes(false), 'some nights busy, some quiet');
});

const quietDay = [1, 2, 3, 4, 5].find((d) => !isBusy(guestsAt('high', d, 10 * 60)));

test('on the card, a stay of three nights costs nothing now and is billed at check-out', () => {
  const out = bookRoom({ purse: 10, booking: null, card: { owed: 0 } }, 'high', 'tv', quietDay, 10 * 60, 3);
  assert.equal(out.purse, 10);
  assert.equal(out.total, 6);
  const b = out.booking;
  for (const d of [quietDay, quietDay + 1, quietDay + 2]) assert.ok(bookedHere(b, 'high', d), `night ${d}`);
  assert.ok(!bookedHere(b, 'high', quietDay + 3));
  assert.ok(!stayOver(b, quietDay + 2));
  assert.ok(stayOver(b, quietDay + 3), 'the morning after the last night');
  const done = checkOut({ booking: b, card: { owed: 1 } });
  assert.equal(done.due, 6);
  assert.deepEqual(done.card, { owed: 7 });
  assert.equal(done.booking, null);
});

test('one stay at a time', () => {
  const b = bookRoom({ purse: 10, booking: null, card: null }, 'high', 'simple', quietDay, 10 * 60).booking;
  assert.equal(bookRoom({ purse: 10, booking: b, card: null }, 'spain', 'simple', quietDay + 5, 10 * 60).why, 'booked');
});

test('with the card stopped, the whole stay is paid from your purse when you book', () => {
  const card = { owed: CARD_LIMIT + 1 };
  assert.ok(!cardWorks(card));
  const out = bookRoom({ purse: 10, booking: null, card }, 'high', 'simple', quietDay, 10 * 60, 2);
  assert.equal(out.purse, 8);
  assert.equal(bill(out.booking), 0, 'nothing more at check-out');
  const short = bookRoom({ purse: 1.5, booking: null, card }, 'france', 'simple', quietDay, 10 * 60, 1);
  assert.equal(short.why, 'money');
  assert.ok(short.price >= 2);
});

test('the card works up to £20 owed, and paying back takes what you can from your purse', () => {
  assert.ok(cardWorks({ owed: 20 }));
  assert.ok(!cardWorks({ owed: 20.5 }));
  assert.deepEqual(payBack({ purse: 3, card: { owed: 10 } }, 5), { purse: 0, card: { owed: 7 }, pay: 3 });
  assert.deepEqual(payBack({ purse: 30, card: { owed: 4 } }, 100), { purse: 26, card: { owed: 0 }, pay: 4 });
  assert.deepEqual(payCardOrPurse({ purse: 1, card: { owed: 0 } }, 5), { purse: 1, card: { owed: 5 }, onCard: true });
  assert.deepEqual(payCardOrPurse({ purse: 6, card: { owed: 25 } }, 5), { purse: 1, card: { owed: 25 }, onCard: false });
  assert.equal(payCardOrPurse({ purse: 1, card: { owed: 25 } }, 5), null);
});

test('every hotel fridge has its own food, and the suite fridge has more', () => {
  for (const h of HOTEL_IDS) {
    assert.ok(fridgeFor(h, 'simple').length >= 1);
    assert.ok(fridgeFor(h, 'suite').length > fridgeFor(h, 'tv').length);
  }
  assert.notDeepEqual(FRIDGE.italy.map((f) => f.id), FRIDGE.spain.map((f) => f.id));
});

test('every hotel has a name', () => {
  for (const h of HOTEL_IDS) assert.ok(HOTELS[h].name);
});
