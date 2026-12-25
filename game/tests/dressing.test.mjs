import test from 'node:test';
import assert from 'node:assert/strict';
import { SLOTS } from '../data/clothes.js';
import { TRIPS } from '../data/trips.js';
import { getJob } from '../data/jobs.js';
import { getShop } from '../data/shops.js';
import { rng } from '../src/engine/list.js';
import { SHIFTS, bellAfter } from '../src/engine/office.js';
import { pieceOf } from '../src/engine/clothes.js';
import { RAILS, planCustomers, newFitting, pickPiece, unpick, fittingStep, wrongSlots, sillyWords, sillyFeel, CHANGE_SECONDS, SHOW_SECONDS } from '../src/engine/dressing.js';

const trip = (id) => TRIPS.find((t) => t.id === id);
const dress = (t, fit = newFitting(), ids = SLOTS.map((s) => t.fits[s][0])) => ids.reduce((f, id) => (id ? pickPiece(f, RAILS[f.step].indexOf(id)) : f), fit);

test("Sainsbury's is a job you can have, with a uniform of its own and customers to dress", () => {
  const job = getJob('sainsburys');
  assert.equal(job.open, true);
  assert.equal(getShop(job.shopId).id, 'sainsburys');
  assert.equal(job.dresses, true);
  assert.equal(job.uniform.topColour, 'orange');
});

test('a dressing shift is ten people, with lunch after five', () => {
  assert.equal(SHIFTS.dress.size, 10);
  assert.equal(bellAfter(5, SHIFTS.dress), 'lunch');
  assert.equal(bellAfter(10, SHIFTS.dress), 'home');
});

test('every trip can be dressed for from the rails, and names real pieces in the right place', () => {
  for (const t of TRIPS) {
    for (const [i, slot] of SLOTS.entries()) {
      assert.ok(t.fits[slot].length, `${t.id} ${slot}`);
      for (const id of t.fits[slot]) { assert.equal(pieceOf(id).slot, slot); assert.ok(RAILS[i].includes(id)); }
    }
  }
});

test('ten different customers, the tricky ones after lunch', () => {
  for (let seed = 1; seed < 30; seed++) {
    const all = planCustomers(10, 5, rng(seed));
    assert.equal(new Set(all.map((c) => c.trip.id)).size, 10);
    assert.deepEqual(all.map((c) => !!c.trip.tricky), [...Array(5).fill(false), ...Array(5).fill(true)]);
  }
});

test('three right pieces: behind the curtain, out looking lovely, then the next customer', () => {
  const t = trip('snowwalk');
  let fit = dress(t);
  assert.equal(fit.stage, 'change');
  assert.equal(fittingStep(fit, t, CHANGE_SECONDS / 2).event, undefined);
  let out = fittingStep(fit, t, CHANGE_SECONDS);
  assert.equal(out.event, 'right');
  out = fittingStep(out.fit, t, SHOW_SECONDS);
  assert.equal(out.event, 'next');
});

test('a silly piece comes out once as wrong, and only that piece is picked again', () => {
  const t = trip('snowwalk');
  let out = fittingStep(dress(t, newFitting(), ['bobble-hat', 'cosy-coat', 'sandals']), t, CHANGE_SECONDS);
  assert.equal(out.event, 'wrong');
  assert.equal(sillyWords(t, out.fit.picks), "Sandals on a snowy walk? That's silly!");
  assert.equal(sillyFeel(t, out.fit.picks), 'cold');
  out = fittingStep(out.fit, t, SHOW_SECONDS);
  assert.equal(out.event, 'again');
  assert.deepEqual(out.fit.picks, { hat: 'bobble-hat', top: 'cosy-coat', shoes: null });
  assert.equal(out.fit.step, 2);
  assert.equal(fittingStep(pickPiece(out.fit, 0), t, CHANGE_SECONDS).event, 'right');
});

test('with only the middle piece wrong, one pick sends them back in', () => {
  const t = trip('beach');
  let out = fittingStep(dress(t, newFitting(), ['sun-hat', 'cosy-coat', 'sandals']), t, CHANGE_SECONDS);
  assert.equal(sillyFeel(t, out.fit.picks), 'hot');
  assert.equal(sillyWords(t, out.fit.picks), "A cosy coat at the beach? That's silly!");
  out = fittingStep(out.fit, t, SHOW_SECONDS);
  assert.equal(out.fit.step, 1);
  const again = pickPiece(out.fit, RAILS[1].indexOf('summer-top'));
  assert.equal(again.stage, 'change');
  assert.deepEqual(wrongSlots(t, again.picks), []);
});

test('you can put the last piece back before they go in', () => {
  const one = pickPiece(newFitting(), 0);
  assert.deepEqual(unpick(one), newFitting());
  assert.deepEqual(unpick(newFitting()), newFitting());
});
