import test from 'node:test';
import assert from 'node:assert/strict';
import { BOXES, PARCEL_THINGS, DOORS } from '../data/parcels.js';
import {
  newRound, parcelNow, pickBox, pickLabel, rightBox, labelText, onScooter, inHand, swapHand, deliverTo, doorAt, doorNear, quickPay,
  ROUND, PARCEL_PAY, QUICK,
} from '../src/engine/parcels.js';

const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const packAll = (r) => { while (r.step !== 'ride') { r = pickBox(r, rightBox(parcelNow(r).thing)).round; r = pickLabel(r, parcelNow(r).answer).round; } return r; };

test('every thing fits a box, and every box is the right one for something', () => {
  const used = new Set(PARCEL_THINGS.map(rightBox));
  assert.ok(!used.has(-1));
  assert.equal(used.size, BOXES.length);
});

test('a round is six different things for six different doors, each with three different labels', () => {
  for (let s = 1; s < 40; s++) {
    const r = newRound(seeded(s));
    assert.equal(new Set(r.parcels.map((p) => p.thing)).size, ROUND);
    assert.equal(new Set(r.parcels.map((p) => p.door)).size, ROUND);
    for (const p of r.parcels) {
      assert.equal(new Set(p.labels.map(labelText)).size, 3);
      assert.equal(p.labels[p.answer].number, p.door.number);
      assert.equal(p.labels[p.answer].road, 'Rose Street');
    }
  }
});

test('a box too small will not close, so you try again; one too big loses the parcel', () => {
  let r = newRound(seeded(3));
  const i = r.parcels.findIndex((p) => rightBox(p.thing) === 1);
  r = { ...r, at: i };
  assert.deepEqual(pickBox(r, 0), { round: r, result: 'small' });
  const big = pickBox(r, 2);
  assert.equal(big.round.parcels[i].state, 'wrong');
  assert.equal(pickBox(r, 1).round.step, 'label');
});

test('the wrong label loses that parcel, and the rest still go', () => {
  let r = newRound(seeded(5));
  r = pickBox(r, rightBox(parcelNow(r).thing)).round;
  r = pickLabel(r, (parcelNow(r).answer + 1) % 3).round;
  r = packAll(r);
  assert.equal(onScooter(r).length, ROUND - 1);
});

test('quick and right pays most, slow pays the plain price, and the wrong door pays nothing', () => {
  const r = packAll(newRound(seeded(7)));
  assert.equal(r.step, 'ride');
  const p = inHand(r);
  assert.equal(deliverTo(r, p.door).pay, PARCEL_PAY + QUICK[0].extra);
  assert.equal(deliverTo({ ...r, seconds: 99 }, p.door).pay, PARCEL_PAY);
  const other = deliverTo(r, DOORS.find((d) => d !== p.door));
  assert.equal(other.pay, 0);
  assert.equal(other.result, 'wrong');
  assert.equal(onScooter(other.round).length, ROUND - 1);
  assert.equal(quickPay(QUICK[0].under), QUICK[1].extra);
});

test('you can swap the parcel in your hand, and the round ends when the scooter is empty', () => {
  let r = packAll(newRound(seeded(9)));
  const first = inHand(r);
  assert.notEqual(inHand(swapHand(r, 1)), first);
  assert.equal(inHand(swapHand(swapHand(r, 1), -1)), first);
  while (r.step === 'ride') r = deliverTo(r, inHand(r).door).round;
  assert.equal(r.step, 'done');
  assert.equal(r.earned, ROUND * (PARCEL_PAY + QUICK[0].extra));
});

test('a round with nothing packed properly ends without a ride', () => {
  let r = newRound(seeded(11));
  while (r.step !== 'done') r = r.step === 'box' ? pickBox(r, rightBox(parcelNow(r).thing)).round : pickLabel(r, (parcelNow(r).answer + 1) % 3).round;
  assert.equal(r.earned, 0);
});

test('you are at a door only when you are close to it', () => {
  assert.equal(doorNear(doorAt(3) + 20), DOORS[3]);
  assert.equal(doorNear((doorAt(3) + doorAt(4)) / 2), null);
});
