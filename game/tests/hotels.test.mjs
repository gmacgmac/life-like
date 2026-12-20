import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOTELS, HOTEL_IDS, ROOMS, guestsAt, isBusy, roomPrice, bookRoom, bookedHere, EVENING } from '../src/engine/hotels.js';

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

test('booking takes the price and gives a room for tonight; one room a night', () => {
  const quietDay = [1, 2, 3, 4, 5].find((d) => !isBusy(guestsAt('high', d, 10 * 60)));
  const out = bookRoom({ purse: 10, booking: null }, 'high', 'tv', quietDay, 10 * 60);
  assert.equal(out.purse, 8);
  assert.deepEqual(out.booking, { hotel: 'high', room: 'tv', day: quietDay });
  assert.ok(bookedHere(out.booking, 'high', quietDay));
  assert.ok(!bookedHere(out.booking, 'high', quietDay + 1), 'gone the next day');
  assert.ok(!bookedHere(out.booking, 'spain', quietDay));
  assert.equal(bookRoom({ purse: 10, booking: out.booking }, 'spain', 'simple', quietDay, 10 * 60).why, 'booked');
  assert.ok(bookRoom({ purse: 10, booking: out.booking }, 'spain', 'simple', quietDay + 1, 10 * 60).booking, 'a new night, a new room');
  const short = bookRoom({ purse: 1.5, booking: null }, 'france', 'simple', quietDay, 10 * 60);
  assert.equal(short.why, 'money');
  assert.ok(short.price >= 2);
});

test('every hotel has a name', () => {
  for (const h of HOTEL_IDS) assert.ok(HOTELS[h].name);
});
